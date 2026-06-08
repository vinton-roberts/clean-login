// Firebase bootstrap file. It reads env vars, guards against missing config,
// and returns a single shared auth instance for the client app.
import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let appInstance;
let authInstance;

// Validate env setup early so the UI can show a readable message instead of
// failing deeper inside Firebase.
export function hasFirebaseConfig() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

export function getFirebaseAuth() {
  if (typeof window === "undefined") {
    return null;
  }

  if (!hasFirebaseConfig()) {
    throw new Error(
      "Missing Firebase configuration. Set the NEXT_PUBLIC_FIREBASE_* variables before signing in."
    );
  }

  if (!appInstance) {
    appInstance = getApps()[0] ?? initializeApp(firebaseConfig);
  }

  // Reuse one auth instance across the client app.
  if (!authInstance) {
    authInstance = getAuth(appInstance);
  }

  return authInstance;
}
