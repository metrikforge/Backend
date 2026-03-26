import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDNc4MN6ZfEVRWY-PCLSwom3a4YaKY5xPA",
  authDomain: "rawfitnessnc-f7346.firebaseapp.com",
  projectId: "rawfitnessnc-f7346",
  storageBucket: "rawfitnessnc-f7346.firebasestorage.app",
  messagingSenderId: "971514213247",
  appId: "1:971514213247:web:4502642ef01bf706a1604a",
  measurementId: "G-98K7E8JJFN"
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

// Analytics - only runs in the browser
const analytics = typeof window !== "undefined" ? isSupported().then((supported) => (supported ? getAnalytics(app) : null)) : null;

export { app, auth, analytics };
