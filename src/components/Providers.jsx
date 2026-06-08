"use client";

// This file just groups the client-side providers in one place. That way the layout stays clean and I only mount auth and toast once.

import { Toaster } from "react-hot-toast";
import { AuthProvider } from "../context/AuthContext";

// Client-only providers live here so the root layout stays minimal.
export function Providers({ children }) {
  return (
    <AuthProvider>
      {children}
      <Toaster position="top-center" />
    </AuthProvider>
  );
}
