'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';
import { dashboardPath } from '../lib/roles';

// Private route guard for the frontend.
// - not logged in  -> send to /login?next=<this page>, and come back after login
// - wrong role     -> show a "not allowed" message
// The server still checks every API call; this only keeps the UI honest.
export default function RequireAuth({ roles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      const next = pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [loading, user, pathname, router]);

  if (loading || !user)
    return (
      <main className="container section">
        <p className="loading">Checking your session…</p>
      </main>
    );

  if (roles && !roles.includes(user.role))
    return (
      <main className="container section">
        <div className="empty">
          <h3>This page is for {roles.join(' and ')} accounts</h3>
          <p className="muted">
            You are signed in as {user.role}. Your own tools are on your dashboard.
          </p>
          <Link className="btn" href={dashboardPath(user.role)}>
            Go to my dashboard
          </Link>
        </div>
      </main>
    );

  return children;
}
