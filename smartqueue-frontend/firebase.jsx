// src/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey:"AIzaSyBo0i8otIB2owwv2KRW_xKNufxu-oJHoWM" ,
  authDomain:  "smart-queue-management-6b11b.firebaseapp.com",
  projectId: "smart-queue-management-6b11b",
  storageBucket: "smart-queue-management-6b11b.firebasestorage.app",
  messagingSenderId: "256975445394",
  appId: "1:256975445394:web:b5f168aa41837aec02b54b",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
