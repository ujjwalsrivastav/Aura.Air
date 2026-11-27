// ============================================================
// src/services/firebaseClient.ts
// Aura.Air Firebase Cloud Initialization & Auth Service
// Resilient dual-mode: Real Firebase backend with offline memory fallback
// ============================================================

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCOt9CobzU2sU01fLHEhzZ0jlPK2-a-9Pk',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'event-566f6.firebaseapp.com',
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || 'https://event-566f6-default-rtdb.firebaseio.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'event-566f6',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'event-566f6.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '678443717012',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:678443717012:web:9e19c20169e776b5813f81',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-ZFKY6QWQDS',
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

try {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
} catch (err) {
  console.warn('Aura.Air: Firebase initialization in offline/fallback mode:', err);
}

export { app, auth };
