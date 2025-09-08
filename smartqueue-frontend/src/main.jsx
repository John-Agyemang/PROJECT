import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './index.css';

// --- Firebase Initialization (Global) ---
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth'; // Import getAuth here

// Your Firebase Config (copied from Firebase Project Settings -> Web App)
const localFirebaseConfig = {
  apiKey: "AIzaSyBo0i8otIB2owwv2KRW_xKNufxu-oJHoWM",
  authDomain: "smart-queue-management-6b11b.firebaseapp.com",
  projectId: "smart-queue-management-6b11b",
  storageBucket: "smart-queue-management-6b11b.firebasestorage.app",
  messagingSenderId: "256975445394",
  appId: "1:256975445394:web:b5f168aa41837aec02b54b",
  measurementId: "G-KEQBR9YSMP"
};

// Use Canvas-provided config or local config
const firebaseConfig = typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config)
  : localFirebaseConfig;

let firebaseApp;
if (!getApps().length) {
  firebaseApp = initializeApp(firebaseConfig);
  console.log("main.jsx: Firebase app initialized successfully.");
} else {
  firebaseApp = getApp();
  console.log("main.jsx: Firebase app already initialized, retrieving existing.");
}

// Export the auth instance directly
export const firebaseAuth = getAuth(firebaseApp);
console.log("main.jsx: Firebase Auth instance exported.");
// --- End Firebase Initialization ---


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
);
