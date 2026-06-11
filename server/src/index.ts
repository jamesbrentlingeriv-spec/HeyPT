import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend requests
app.use(cors({
  origin: '*', // In production, restrict this to your frontend URL
  methods: ['POST', 'GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Helper function to format phone number to E.164 standard
function formatPhoneNumber(phone: string): string {
  // Strip all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length === 10) {
    return `+1${cleaned}`;
  } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+${cleaned}`;
  }
  
  // Return cleaned version if it's already in some custom length (fallback)
  return cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
}

// REST API endpoint to relay SMS messages via Claw Messenger
app.post('/api/send-message', async (req: Request, res: Response): Promise<void> => {
  const { phone_number, text } = req.body;

  // Basic Validation
  if (!phone_number) {
    res.status(400).json({ error: 'Phone number is required.' });
    return;
  }

  if (!text || text.trim() === '') {
    res.status(400).json({ error: 'Message content is required.' });
    return;
  }

  // Double check that phone number matches a 10-digit or E.164 pattern after cleanup
  const formattedPhone = formatPhoneNumber(phone_number);
  if (formattedPhone.length < 11) {
    res.status(400).json({ error: 'Invalid phone number format. Please provide a 10-digit US number.' });
    return;
  }

  // Get Claw Messenger API Key
  const apiKey = process.env.CLAW_API_KEY;
  if (!apiKey || apiKey === 'your_claw_messenger_api_key_here') {
    console.error('Error: CLAW_API_KEY environment variable is not configured or is default.');
    res.status(500).json({ 
      error: 'Backend Configuration Error: Claw Messenger API Key is missing. Please contact the administrator.' 
    });
    return;
  }

  try {
    console.log(`Forwarding message to Claw Messenger for number: ${formattedPhone}`);
    
    // Relay POST request to Claw Messenger REST API
    const response = await axios.post(
      'https://claw-messenger.onrender.com/api/agent/send-message',
      {
        phone_number: formattedPhone,
        text: text
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000 // 10 second timeout
      }
    );

    console.log('Claw Messenger API Success:', response.status, response.data);
    res.status(200).json({ 
      success: true, 
      message: 'Message sent successfully!',
      details: response.data 
    });

  } catch (error: any) {
    console.error('Claw Messenger API Error:', error.response?.status, error.response?.data || error.message);

    // Map specific Claw Messenger/HTTP errors to user-friendly UI responses
    if (error.response) {
      const status = error.response.status;
      const responseData = error.response.data;

      if (status === 429) {
        res.status(429).json({ 
          error: 'Daily message sending limit reached on Claw Messenger. Please try again tomorrow or upgrade your plan.' 
        });
        return;
      }

      if (status === 401 || status === 403) {
        res.status(502).json({ 
          error: 'Authentication failure with Claw Messenger. Please check the backend API credentials.' 
        });
        return;
      }

      // Check if Claw Messenger returned a custom limit-reached message in response body
      const errorMsg = typeof responseData === 'string' 
        ? responseData 
        : (responseData?.error || responseData?.message || '');

      if (errorMsg.toLowerCase().includes('limit') || errorMsg.toLowerCase().includes('quota')) {
        res.status(429).json({ 
          error: 'Message sending failed: Claw Messenger message limit has been reached.' 
        });
        return;
      }

      // Default relay response for bad requests/validation issues from the provider
      res.status(status).json({ 
        error: `Claw Messenger API Error: ${errorMsg || 'Failed to send message.'}` 
      });
    } else if (error.code === 'ECONNABORTED') {
      res.status(504).json({ error: 'Connection to Claw Messenger timed out. Please try again.' });
    } else {
      res.status(500).json({ error: `Network/Server Error: ${error.message || 'Unknown error occurred.'}` });
    }
  }
});

app.listen(PORT, () => {
  console.log(`HeyPT Express Server is running on port ${PORT}`);
});
