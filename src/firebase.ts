import { initializeApp, getApps } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import type { Auth } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';
import type { Analytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Check if Firebase keys are fully configured
const isFirebaseConfigured = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey.trim() !== '' &&
  firebaseConfig.projectId && 
  firebaseConfig.projectId.trim() !== '';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let analytics: Analytics | null = null;
let isSandbox = true;

if (isFirebaseConfigured) {
  try {
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
    }
    auth = getAuth(app);
    if (firebaseConfig.measurementId) {
      analytics = getAnalytics(app);
    }
    isSandbox = false;
    console.log('Firebase initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize Firebase, falling back to Sandbox Mode:', error);
    isSandbox = true;
  }
} else {
  console.log('Firebase configuration is empty or incomplete. Running in Sandbox Mock Mode.');
  isSandbox = true;
}

export { app, auth, analytics, isSandbox };
