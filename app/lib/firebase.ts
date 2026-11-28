import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD8AjnZGi01J16r6qP79KKDlbCNEnklqx8",
  authDomain: "yt-katha-kirtan.firebaseapp.com",
  projectId: "yt-katha-kirtan",
  storageBucket: "yt-katha-kirtan.firebasestorage.app",
  messagingSenderId: "322322237418",
  appId: "1:322322237418:web:920604452e038336c2d493"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();