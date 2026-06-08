"use client";

// This is where the app listens to Firebase auth state. It gives the rest of the UI access to the current user, a loading state, and a normalized app-level user object.”

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { getFirebaseAuth, hasFirebaseConfig } from "../lib/firebase";
import { mapFirebaseUserToAppUser } from "../models/user";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(hasFirebaseConfig);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe = () => {};
    let fallbackTimer;

    try {
      const auth = getFirebaseAuth();

      if (!auth) {
        return unsubscribe;
      }

      // Firebase is the source of truth for the current session.
      unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (!isMounted) {
          return;
        }

        setUser(firebaseUser);
        setLoading(false);
      });
    } catch (error) {
      console.error("Firebase auth provider could not start.", error);
      fallbackTimer = setTimeout(() => {
        if (isMounted) {
          setLoading(false);
        }
      }, 0);
    }

    return () => {
      isMounted = false;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
      }
      unsubscribe();
    };
  }, []);

  // appUser is the tutorial-friendly model you can extend with roles,
  // profile data, or custom claims in later parts.
  const appUser = useMemo(() => mapFirebaseUserToAppUser(user), [user]);
  const value = useMemo(
    () => ({ user, appUser, loading }),
    [appUser, loading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return context;
}
