import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC7_YlqBnc18LHXIx-HZ9dXxFzCTbCq_zU",
  authDomain: "flutter-fire-base-4c641.firebaseapp.com",
  projectId: "flutter-fire-base-4c641",
  storageBucket: "flutter-fire-base-4c641.appspot.com",
  messagingSenderId: "1040079187589",
  appId: "1:1040079187589:web:9e034dbc27b3dfe56543ec",
  measurementId: "G-NNGH9EYZZ7"
};

// Prevent multiple initialization (IMPORTANT for Expo)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);