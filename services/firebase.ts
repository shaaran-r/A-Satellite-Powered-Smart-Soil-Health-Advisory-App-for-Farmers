// Firebase client configuration for React Native
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "annam-4e4d3.firebaseapp.com",
  databaseURL: "https://annam-4e4d3-default-rtdb.asia-southeast1.firebasedatabase.app/",
  projectId: "annam-4e4d3",
  storageBucket: "annam-4e4d3.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const database = getDatabase(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;