'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Script from 'next/script';
import api from '../../lib/api';
import GoogleSignIn from '../../components/GoogleSignIn';
export default function Login() {
  const router = useRouter(),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password }),
        next = new URLSearchParams(window.location.search).get('next');
      router.push(
        next ||
          `/dashboard/${data.user.role === 'Admin' ? 'admin' : data.user.role === 'Turf Owner' ? 'owner' : 'customer'}`
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
      <main className="container section" style={{ maxWidth: 480 }}>
        <div className="card stat">
          <h1>Welcome back</h1>
          <p className="muted">Sign in to manage your games and bookings.</p>
          <form onSubmit={submit} className="grid">
            <label>
              Email
              <input
                className="field"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                className="field"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button className="btn" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            {error && <p className="message">{error}</p>}
          </form>
          <GoogleSignIn />
          <p className="muted">
            New to TurfBook? <Link href="/register">Create an account</Link>
          </p>
        </div>
      </main>
    </>
  );
}
