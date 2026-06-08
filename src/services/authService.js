// I’m keeping the Firebase sign-in and sign-out calls in a small service layer. That keeps the page components focused on UI instead of SDK details.

import {
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { getFirebaseAuth } from "../lib/firebase";

// Centralize Firebase auth calls so route components stay UI-focused.
export async function login(email, password, rememberMe = false) {
  const auth = getFirebaseAuth();

  if (!auth) {
    throw new Error("Firebase auth is only available in the browser.");
  }

  try {
    await setPersistence(
      auth,
      rememberMe ? browserLocalPersistence : browserSessionPersistence
    );

    const credential = await signInWithEmailAndPassword(auth, email, password);
    return credential.user;
  } catch (error) {
    if (error?.code === "auth/invalid-api-key") {
      throw new Error("Firebase configuration is invalid.");
    }

    throw error;
  }
}

export async function logout() {
  const auth = getFirebaseAuth();

  if (!auth) {
    return;
  }

  await signOut(auth);
}
