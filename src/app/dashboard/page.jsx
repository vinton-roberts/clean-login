"use client";

// This is the protected dashboard route. For part 1, I’m checking auth on the client and redirecting back to /login if there’s no current user.
import { startTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import FullScreenLoader from "../../components/FullScreenLoader";
import { useAuth } from "../../context/AuthContext";
import { isActiveUser } from "../../models/user";
import { logout } from "../../services/authService";

export default function DashboardPage() {
  const { user, appUser, loading } = useAuth();
  const router = useRouter();

  // Part 1 protects this route on the client for simplicity.
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, router, user]);

  async function handleLogout() {
    try {
      await logout();
      toast.success("Logged out");

      // Once Firebase clears the session, return to the login route.
      startTransition(() => {
        router.replace("/login");
      });
    } catch {
      toast.error("Unable to log out right now.");
    }
  }

  if (loading || !user) {
    return <FullScreenLoader label="Loading your dashboard..." />;
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Protected route</p>
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="muted-copy">
            This page is only visible when Firebase reports an authenticated user.
          </p>
        </div>

        <button type="button" className="secondary-button" onClick={handleLogout}>
          Logout
        </button>
      </section>

      <section className="metric-grid">
        <article className="metric-card">
          <span className="metric-label">Signed in as</span>
          <strong>{appUser?.email ?? user.email}</strong>
        </article>

        <article className="metric-card">
          <span className="metric-label">Role</span>
          <strong>{appUser?.role ?? "user"}</strong>
        </article>

        <article className="metric-card">
          <span className="metric-label">Status</span>
          <strong>{isActiveUser(appUser) ? "Active" : "Suspended"}</strong>
        </article>
      </section>

      <section className="session-card">
        <div>
          <p className="eyebrow">Session details</p>
          <h2>Current user</h2>
        </div>

        <dl className="details-grid">
          <div>
            <dt>UID</dt>
            <dd>{appUser?.id ?? user.uid}</dd>
          </div>
          <div>
            <dt>Provider</dt>
            <dd>{appUser?.providerId ?? "password"}</dd>
          </div>
          <div>
            <dt>Display name</dt>
            <dd>{appUser?.displayName || "Not set"}</dd>
          </div>
          <div>
            <dt>Last sign-in</dt>
            <dd>{appUser?.lastSignInAt || "Unavailable"}</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
