import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// TODO: Replace with your actual Firebase config from Firebase Console
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDcCvnKjwSiKLOa9hSKoKcC-2PaYyN_Ubk",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||  "deepfake-detector-deca9.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||  "deepfake-detector-deca9",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "deepfake-detector-deca9.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "282769219583",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:282769219583:web:b5156ae6aff707f41751ca",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-X2J4WP6QJ4"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)

export default app
