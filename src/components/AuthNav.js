'use client';
import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../lib/api';

function dashboardFor(role) {
  return role === 'Admin' ? 'admin' : role === 'Turf Owner' ? 'owner' : 'customer';
}
export default function AuthNav() {
  const [user, setUser] = useState(null),
    [checked, setChecked] = useState(false),
    [busy, setBusy] = useState(false),
    router = useRouter(),
    pathname = usePathname();
  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setChecked(true);
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh, pathname]);
  async function logout() {
    setBusy(true);
    try {
      await api.post('/auth/logout');
      setUser(null);
      router.push('/login');
      router.refresh();
    } catch {
      await refresh();
    } finally {
      setBusy(false);
    }
  }
  if (!checked)
    return (
      <Link href="/login" className="btn">
        Sign in
      </Link>
    );
  if (!user)
    return (
      <Link href={`/login?next=${encodeURIComponent(pathname || '/')}`} className="btn">
        Sign in
      </Link>
    );
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span className="muted" style={{ fontSize: 13 }}>
        {user.name} · {user.role}
      </span>
      <Link href={`/dashboard/${dashboardFor(user.role)}`} className="btn outline">
        Dashboard
      </Link>
      <Link href="/profile" className="btn outline">
        Profile
      </Link>
      <button type="button" className="btn" disabled={busy} onClick={logout}>
        {busy ? 'Signing out…' : 'Logout'}
      </button>
    </div>
  );
}
