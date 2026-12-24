'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../lib/api';
export default function Register() {
  const router = useRouter(),
    [form, setForm] = useState({ name: '', email: '', password: '' }),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/auth/register', form);
      router.push('/dashboard/customer');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="container section" style={{ maxWidth: 480 }}>
      <div className="card stat">
        <h1>Create your account</h1>
        <p className="muted">Join players booking pitches around you.</p>
        <form onSubmit={submit} className="grid">
          {[
            ['name', 'Full name', 'text'],
            ['email', 'Email', 'email'],
            ['password', 'Password', 'password'],
          ].map(([k, l, t]) => (
            <label key={k}>
              {l}
              <input
                className="field"
                type={t}
                minLength={k === 'password' ? 8 : undefined}
                required
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              />
            </label>
          ))}
          <button className="btn" disabled={busy}>
            {busy ? 'Creating…' : 'Create account'}
          </button>
          {error && <p className="message">{error}</p>}
        </form>
        <p className="muted">
          Already registered? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
