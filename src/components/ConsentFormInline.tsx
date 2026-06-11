import React, { useState, useEffect } from 'react';

interface ConsentFormInlineProps {
  phoneNumber: string;
  onChangePhone: (phone: string) => void;
  consentChecked: boolean;
  onChangeConsent: (checked: boolean) => void;
}

export default function ConsentFormInline({
  phoneNumber,
  onChangePhone,
  consentChecked,
  onChangeConsent
}: ConsentFormInlineProps) {
  const [patientName, setPatientName] = useState<string>('');
  const [dob, setDob] = useState<string>('');
  const [consentChoice, setConsentChoice] = useState<'yes' | 'no' | null>(null);
  const [signature, setSignature] = useState<string>('');
  const [signDate, setSignDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  // Sync phone number from parent input
  const [localPhone, setLocalPhone] = useState<string>('');
  
  useEffect(() => {
    // Format to (XXX) XXX-XXXX for display in form if it's 10 digits
    const cleaned = phoneNumber.replace(/\D/g, '');
    if (cleaned.length === 10) {
      setLocalPhone(`(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`);
    } else {
      setLocalPhone(phoneNumber);
    }
  }, [phoneNumber]);

  // Handle phone changes inside the consent form
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\D/g, '');
    let formatted = '';
    
    if (rawVal.length === 0) {
      formatted = '';
    } else if (rawVal.length <= 3) {
      formatted = `(${rawVal}`;
    } else if (rawVal.length <= 6) {
      formatted = `(${rawVal.slice(0, 3)}) ${rawVal.slice(3)}`;
    } else {
      formatted = `(${rawVal.slice(0, 3)}) ${rawVal.slice(3, 6)}-${rawVal.slice(6, 10)}`;
    }
    
    setLocalPhone(formatted);
    // Send formatted phone value back to parent
    onChangePhone(formatted);
  };

  // Sync signature and consent choice with parent checkbox
  useEffect(() => {
    if (consentChoice === 'yes' && signature.trim() !== '' && patientName.trim() !== '' && dob !== '' && phoneNumber.replace(/\D/g, '').length === 10) {
      onChangeConsent(true);
    } else {
      onChangeConsent(false);
    }
  }, [consentChoice, signature, patientName, dob, phoneNumber]);

  // Sync back from parent checking/unchecking consent
  useEffect(() => {
    if (!consentChecked) {
      // If parent consent was unchecked, but choice is still yes, keep it but allow user to toggle
    } else if (consentChecked && consentChoice !== 'yes') {
      setConsentChoice('yes');
    }
  }, [consentChecked]);

  const handlePrint = (e: React.FormEvent) => {
    e.preventDefault();
    window.print();
  };

  return (
    <div className="mt-4 border border-slate-800 rounded-xl overflow-hidden bg-slate-900/40">
      {/* Header Toggle bar */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="px-4 py-3 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between cursor-pointer select-none hover:bg-slate-950/80 transition-colors print:hidden"
      >
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase font-bold text-slate-350 tracking-wider">
            Digital Patient Consent Form
          </span>
          {consentChecked ? (
            <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Signed & Valid
            </span>
          ) : (
            <span className="text-[9px] bg-slate-800 border border-slate-700 text-slate-450 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Incomplete
            </span>
          )}
        </div>
        <button 
          type="button"
          className="text-xs text-teal-400 font-bold uppercase hover:text-teal-350"
        >
          {isExpanded ? 'Collapse Form [-]' : 'Expand Form [+]'}
        </button>
      </div>

      {/* Styled Consent Form Container */}
      <div 
        className={`${isExpanded ? 'block' : 'hidden'} print:block p-4 md:p-6 bg-slate-950/20`}
      >
        {/* Scoped CSS styling to match the user's provided HTML exactly */}
        <style dangerouslySetInnerHTML={{ __html: `
          #inline-consent-form-sheet {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 850px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 40px 30px;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            border-top: 8px solid #2563eb;
            border-radius: 8px;
            color: #1f2937;
            text-align: left;
          }
          @media (min-width: 768px) {
            #inline-consent-form-sheet {
              padding: 50px 60px;
            }
          }
          #inline-consent-form-sheet * {
            box-sizing: border-box;
          }
          #inline-consent-form-sheet .header {
            text-align: center;
            margin-bottom: 35px;
            padding-bottom: 25px;
            border-bottom: 2px solid #e5e7eb;
          }
          #inline-consent-form-sheet .header h1 {
            margin: 0 0 12px 0;
            font-size: 24px;
            font-weight: 700;
            color: #1e3a8a;
            letter-spacing: 0.5px;
            line-height: 1.2;
          }
          #inline-consent-form-sheet .header p {
            margin: 5px 0;
            font-size: 14px;
            color: #4b5563;
          }
          #inline-consent-form-sheet .form-title {
            text-align: center;
            font-size: 20px;
            font-weight: 700;
            margin-bottom: 35px;
            color: #111827;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          #inline-consent-form-sheet .form-row {
            display: flex;
            flex-direction: column;
            gap: 15px;
            margin-bottom: 20px;
          }
          @media (min-width: 640px) {
            #inline-consent-form-sheet .form-row {
              flex-direction: row;
              gap: 25px;
              margin-bottom: 25px;
            }
          }
          #inline-consent-form-sheet .form-group {
            flex: 1;
            display: flex;
            flex-direction: column;
          }
          #inline-consent-form-sheet label {
            font-weight: 600;
            margin-bottom: 8px;
            font-size: 13px;
            color: #374151;
            text-transform: none;
            letter-spacing: normal;
          }
          #inline-consent-form-sheet input[type="text"], 
          #inline-consent-form-sheet input[type="date"], 
          #inline-consent-form-sheet input[type="tel"] {
            padding: 10px 12px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 15px;
            font-family: inherit;
            background-color: #f9fafb;
            color: #1f2937 !important;
            transition: all 0.2s;
            width: 100%;
          }
          #inline-consent-form-sheet input[type="text"]:focus, 
          #inline-consent-form-sheet input[type="date"]:focus, 
          #inline-consent-form-sheet input[type="tel"]:focus {
            outline: none;
            border-color: #2563eb;
            background-color: #ffffff;
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
          }
          #inline-consent-form-sheet .content-section {
            background-color: #f8fafc;
            padding: 20px;
            border-left: 4px solid #3b82f6;
            border-radius: 0 6px 6px 0;
            margin-bottom: 35px;
          }
          @media (min-width: 768px) {
            #inline-consent-form-sheet .content-section {
              padding: 25px;
            }
          }
          #inline-consent-form-sheet .content-section h3 {
            margin-top: 0;
            font-size: 16px;
            font-weight: 700;
            color: #1e3a8a;
            margin-bottom: 12px;
          }
          #inline-consent-form-sheet .content-section p, 
          #inline-consent-form-sheet .content-section li {
            font-size: 14px;
            line-height: 1.6;
            color: #4b5563;
          }
          #inline-consent-form-sheet .content-section ul {
            margin-top: 10px;
            padding-left: 20px;
            margin-bottom: 0;
            list-style-type: disc;
          }
          #inline-consent-form-sheet .content-section li {
            margin-bottom: 6px;
          }
          #inline-consent-form-sheet .consent-options {
            margin-bottom: 35px;
          }
          #inline-consent-form-sheet .radio-group {
            display: flex;
            align-items: flex-start;
            margin-bottom: 15px;
            padding: 15px;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            background-color: #ffffff;
            cursor: pointer;
            transition: all 0.2s;
          }
          #inline-consent-form-sheet .radio-group:hover {
            border-color: #9ca3af;
            background-color: #f9fafb;
          }
          #inline-consent-form-sheet .radio-group.selected {
            border-color: #2563eb;
            background-color: #eff6ff;
          }
          #inline-consent-form-sheet .radio-group input[type="radio"] {
            margin-top: 5px;
            margin-right: 15px;
            transform: scale(1.2);
            accent-color: #2563eb;
            flex-shrink: 0;
          }
          #inline-consent-form-sheet .radio-label {
            font-size: 14px;
            line-height: 1.5;
            font-weight: 500;
            color: #1f2937;
          }
          #inline-consent-form-sheet .signature-section {
            display: flex;
            flex-direction: column;
            gap: 20px;
            margin-top: 40px;
            padding-top: 30px;
            border-top: 2px solid #e5e7eb;
          }
          @media (min-width: 640px) {
            #inline-consent-form-sheet .signature-section {
              flex-direction: row;
              gap: 30px;
              margin-top: 45px;
              padding-top: 35px;
            }
          }
          #inline-consent-form-sheet .signature-box {
            flex: 2;
          }
          #inline-consent-form-sheet .date-box {
            flex: 1;
          }
          #inline-consent-form-sheet .signature-input {
            width: 100%;
            border: none !important;
            border-bottom: 2px solid #9ca3af !important;
            border-radius: 0 !important;
            padding: 8px 5px !important;
            background-color: transparent !important;
            font-family: 'Brush Script MT', 'Cedarville Cursive', cursive, sans-serif;
            font-size: 24px !important;
            color: #1e3a8a !important;
          }
          #inline-consent-form-sheet .signature-input:focus {
            box-shadow: none !important;
            border-bottom-color: #2563eb !important;
            outline: none;
          }
          #inline-consent-form-sheet .print-btn {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 10px;
            width: 230px;
            margin: 35px auto 10px;
            padding: 12px 20px;
            background-color: #2563eb;
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            transition: background-color 0.2s;
            box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.2);
          }
          #inline-consent-form-sheet .print-btn:hover {
            background-color: #1d4ed8;
          }
          #inline-consent-form-sheet .print-btn svg {
            width: 18px;
            height: 18px;
          }

          /* Print Stylesheet using visibility block layout */
          @media print {
            body {
              background-color: white !important;
              color: black !important;
              margin: 0 !important;
              padding: 0 !important;
            }
            /* Make everything invisible */
            body * {
              visibility: hidden !important;
            }
            /* Make ONLY the printable sheet and its children visible */
            #inline-consent-form-sheet-wrapper,
            #inline-consent-form-sheet-wrapper *,
            #inline-consent-form-sheet,
            #inline-consent-form-sheet * {
              visibility: visible !important;
            }
            /* Position sheet at top-left of page and strip styles */
            #inline-consent-form-sheet-wrapper {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
              background: white !important;
              z-index: 999999 !important;
            }
            #inline-consent-form-sheet {
              box-shadow: none !important;
              border: none !important;
              padding: 0 !important;
              margin: 0 !important;
              max-width: 100% !important;
              width: 100% !important;
              background: white !important;
            }
            .print-btn, button {
              display: none !important;
            }
            input[type="text"], input[type="date"], input[type="tel"] {
              border: 1px solid #9ca3af !important;
              background-color: transparent !important;
            }
            .radio-group {
              border: 1px solid #9ca3af !important;
              background-color: transparent !important;
            }
          }
        ` }} />

        {/* Outer print wrapper */}
        <div id="inline-consent-form-sheet-wrapper" className="w-full flex justify-center">
          
          {/* Main Paper Sheet styled with the exact CSS */}
          <div id="inline-consent-form-sheet">
            
            <div className="header">
              <h1>Pal Optical / Dr. Klecker and Robbins Office</h1>
              <p>1555 E New Circle Rd Suite 146</p>
              <p>Lexington, KY 40509</p>
              <p>Fax: (859) 266-9504</p>
            </div>

            <div className="form-title">Patient Consent for Text Messaging</div>

            <form onSubmit={handlePrint}>
              <div className="form-row">
                <div className="form-group" style={{ flex: 2 }}>
                  <label htmlFor="patientName">Patient Name</label>
                  <input 
                    type="text" 
                    id="patientName" 
                    placeholder="Enter full name" 
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    required 
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label htmlFor="dob">Date of Birth</label>
                  <input 
                    type="date" 
                    id="dob" 
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="mobile">Mobile Phone Number</label>
                  <input 
                    type="tel" 
                    id="mobile" 
                    placeholder="(555) 555-5555" 
                    value={localPhone}
                    onChange={handlePhoneChange}
                    required 
                  />
                </div>
              </div>

              <div className="content-section">
                <h3>What to Expect</h3>
                <p>By opting in, you agree to receive automated and manual text messages for administrative purposes only. These may include:</p>
                <ul>
                  <li>Notifications that your glasses or contact lenses are ready for pickup.</li>
                  <li>Eye exam appointment reminders and confirmations.</li>
                  <li>General office updates (e.g., holiday closures or weather delays).</li>
                </ul>

                <h3 style={{ marginTop: '25px' }}>Important Privacy & Security Disclosures</h3>
                <ul>
                  <li><strong>No Medical Information:</strong> Standard text messaging is not a secure, encrypted, or HIPAA-compliant form of communication. We will <strong>never</strong> ask for, nor will we send, sensitive Protected Health Information (PHI) such as medical diagnoses, prescriptions, or payment details via text message.</li>
                  <li><strong>Do Not Reply with PHI:</strong> Please do not reply to our text messages with any personal medical or financial information. If you need to discuss your health or prescription, please call our office directly.</li>
                  <li><strong>Cost:</strong> Standard message and data rates applied by your mobile carrier may apply.</li>
                </ul>

                <h3 style={{ marginTop: '25px' }}>Opting Out</h3>
                <p>Your consent to receive text messages is entirely voluntary. You may opt out at any time by replying "STOP" to any message you receive from us, or by notifying our front desk staff to update your communication preferences.</p>
              </div>

              <div className="consent-options">
                <label className={`radio-group ${consentChoice === 'yes' ? 'selected' : ''}`}>
                  <input 
                    type="radio" 
                    name="consentChoice" 
                    value="yes" 
                    checked={consentChoice === 'yes'}
                    onChange={() => setConsentChoice('yes')}
                    required 
                  />
                  <span className="radio-label">
                    <strong>YES, I CONSENT</strong> to receive text messages from Pal Optical and the office of Dr. Klecker & Dr. Robbins at the mobile number provided above. I understand the security risks of unencrypted SMS communication.
                  </span>
                </label>

                <label className={`radio-group ${consentChoice === 'no' ? 'selected' : ''}`}>
                  <input 
                    type="radio" 
                    name="consentChoice" 
                    value="no" 
                    checked={consentChoice === 'no'}
                    onChange={() => setConsentChoice('no')}
                    required 
                  />
                  <span className="radio-label">
                    <strong>NO, I DO NOT CONSENT</strong> to receive text messages. I prefer to be contacted via phone call or standard mail.
                  </span>
                </label>
              </div>

              <div className="signature-section">
                <div className="form-group signature-box">
                  <label htmlFor="signature">Digital Signature of Patient (or Guardian)</label>
                  <input 
                    type="text" 
                    id="signature" 
                    className="signature-input" 
                    placeholder="Type name to sign" 
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                    required 
                  />
                </div>
                <div className="form-group date-box">
                  <label htmlFor="signDate">Date</label>
                  <input 
                    type="date" 
                    id="signDate" 
                    value={signDate}
                    onChange={(e) => setSignDate(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <button type="submit" className="print-btn">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
                </svg>
                Print / Save as PDF
              </button>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
}
