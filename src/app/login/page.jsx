"use client";

// Login screen for part 1 of the tutorial. It owns the form state, lightweight
// This is the main login screen. I’m handling the local form state here, adding a bit of client-side validation, and then calling the auth service to sign the user in and redirect them to the dashboard.

import { Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import heroImage from "../../assets/hero.jpg";
import FullScreenLoader from "../../components/FullScreenLoader";
import { useAuth } from "../../context/AuthContext";
import useDebounce from "../../hooks/useDebounce";
import { login } from "../../services/authService";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SPECIAL_REGEX = /[!@#$%^&*(),.?":{}|<>]/;
const REMEMBER_ME_STORAGE_KEY = "login_app.remember_me";
const REMEMBERED_EMAIL_STORAGE_KEY = "login_app.remembered_email";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [blocked, setBlocked] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [storageReady, setStorageReady] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);

  const timeoutRef = useRef(null);

  const debouncedEmail = useDebounce(email, 400);
  const debouncedPassword = useDebounce(password, 400);

  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Debounce lets the live validation hints react a moment after typing.
  const emailIsValid = useMemo(() => {
    if (!debouncedEmail) {
      return false;
    }

    return EMAIL_REGEX.test(debouncedEmail);
  }, [debouncedEmail]);

  const passwordChecks = useMemo(() => {
    const minLength = debouncedPassword.length >= 8;
    const hasNumber = /\d/.test(debouncedPassword);
    const hasSpecial = SPECIAL_REGEX.test(debouncedPassword);

    return { minLength, hasNumber, hasSpecial };
  }, [debouncedPassword]);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/dashboard");
    }
  }, [authLoading, router, user]);

  useEffect(() => {
    const savedRememberMe =
      window.localStorage.getItem(REMEMBER_ME_STORAGE_KEY) === "true";
    const savedEmail =
      window.localStorage.getItem(REMEMBERED_EMAIL_STORAGE_KEY) ?? "";

    setRememberMe(savedRememberMe);
    if (savedEmail) {
      setEmail(savedEmail);
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) {
      return;
    }

    if (rememberMe) {
      window.localStorage.setItem(REMEMBER_ME_STORAGE_KEY, "true");

      if (email.trim()) {
        window.localStorage.setItem(
          REMEMBERED_EMAIL_STORAGE_KEY,
          email.trim()
        );
      } else {
        window.localStorage.removeItem(REMEMBERED_EMAIL_STORAGE_KEY);
      }

      return;
    }

    window.localStorage.removeItem(REMEMBER_ME_STORAGE_KEY);
    window.localStorage.removeItem(REMEMBERED_EMAIL_STORAGE_KEY);
  }, [email, rememberMe, storageReady]);

  // Clear the temporary lockout timer if the component unmounts early.
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleLogin(event) {
    event.preventDefault();

    // This is intentionally client-side validation for the part 1 tutorial.
    if (blocked) {
      setFormMessage("Too many failed attempts. Try again later.");
      return;
    }

    if (!email || !password) {
      setFormMessage("All fields are required.");
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setFormMessage("Enter a valid email.");
      return;
    }

    if (password.length < 8) {
      setFormMessage("Password must be at least 8 characters.");
      return;
    }

    try {
      setFormMessage("");
      setLoading(true);
      await login(email, password, rememberMe);

      // Navigation after login is non-urgent, so we wrap it in a transition.
      startTransition(() => {
        router.replace("/dashboard");
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Invalid email or password";

      if (
        message === "Firebase configuration is invalid." ||
        message.startsWith("Missing Firebase configuration")
      ) {
        setFormMessage(message);
        return;
      }

      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setFormMessage("Invalid email or password");

      if (nextAttempts >= 5) {
        setBlocked(true);
        setFormMessage("Too many attempts. Locked for 60 seconds.");

        timeoutRef.current = setTimeout(() => {
          setBlocked(false);
          setAttempts(0);
          setFormMessage("");
        }, 60_000);
      }
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || user) {
    return <FullScreenLoader label="Checking your session..." />;
  }

  return (
    <main className="auth-shell">
      <section className="auth-art">
        <p className="eyebrow">Next.js App Router</p>
        <h1 className="hero-title">Firebase login App...</h1>

        <div className="hero-frame">
          <Image
            src={heroImage}
            alt="Scenic hot air balloons over a mountain landscape"
            fill
            priority
            sizes="(max-width: 900px) 100vw, 50vw"
            className="hero-image"
          />
        </div>
      </section>

      <section className="auth-card">
        <div className="auth-card__header">
          <p className="eyebrow">Welcome back</p>
          <h2>Sign in to continue</h2>
          <p className="muted-copy">
            Use your email and password to access dashboard.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleLogin}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setEmailTouched(true);
                setFormMessage("");
              }}
              disabled={loading || blocked}
            />
            {emailTouched && email.length > 0 && (
              <small className={emailIsValid ? "hint hint--success" : "hint"}>
                {emailIsValid ? "Email looks valid" : "Email format is invalid"}
              </small>
            )}
          </label>

          <label className="field">
            <span>Password</span>
            <div className="field__control">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setFormMessage("");
                }}
                disabled={loading || blocked}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                disabled={loading || blocked}
              >
                {showPassword ? (
                  <EyeOff aria-hidden="true" />
                ) : (
                  <Eye aria-hidden="true" />
                )}
              </button>
            </div>
            {password.length > 0 && (
              <small className="hint">
                <span>
                  {passwordChecks.minLength ? "✓ 8+ chars" : "• 8+ chars"}
                </span>
                <span>
                  {passwordChecks.hasNumber ? "✓ number" : "• number"}
                </span>
                <span>
                  {passwordChecks.hasSpecial ? "✓ special" : "• special"}
                </span>
              </small>
            )}
          </label>

          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              disabled={loading || blocked}
            />
            <span>Remember me</span>
          </label>

          {formMessage && (
            <p className="form-message" role="alert">
              {formMessage}
            </p>
          )}

          <button
            type="submit"
            className="primary-button"
            disabled={loading || blocked}
          >
            {blocked
              ? "Locked for 60 seconds"
              : loading
                ? "Signing in..."
                : "Login"}
          </button>

          {attempts > 0 && !blocked && (
            <small className="attempts-copy">
              Failed attempts: {attempts} / 5
            </small>
          )}
        </form>
      </section>
    </main>
  );
}
