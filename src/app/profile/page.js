'use client';
import { useEffect, useState } from 'react';
import api from '../../lib/api';
export default function Profile() {
  const [user, setUser] = useState(null),
    [name, setName] = useState(''),
    [phone, setPhone] = useState(''),
    [error, setError] = useState(''),
    [success, setSuccess] = useState(''),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    api
      .get('/auth/me')
      .then((r) => {
        setUser(r.data.user);
        setName(r.data.user.name);
        setPhone(r.data.user.phone || '');
      })
      .catch((e) => setError(e.message));
  }, []);
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.patch('/auth/profile', { name, phone });
      setUser(data.user);
      setSuccess('Profile updated.');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    await api.post('/auth/logout');
    location.href = '/';
  }
  return (
    <main className="container section" style={{ maxWidth: 650 }}>
      <h1>Profile</h1>
      {error && <p className="error-box">{error}</p>}
      {user ? (
        <article className="panel">
          <form className="grid" onSubmit={save}>
            <label>
              Name
              <input
                className="field"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Email
              <input className="field" readOnly value={user.email} />
            </label>
            <label>
              Phone (optional)
              <input
                className="field"
                maxLength={30}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <p>Role: {user.role}</p>
            <button className="btn" disabled={busy}>
              {busy ? 'Saving…' : 'Save profile'}
            </button>
            {success && <p className="muted">{success}</p>}
          </form>
          <button className="btn outline" onClick={logout}>
            Sign out
          </button>
        </article>
      ) : !error ? (
        <p className="loading">Loading profile…</p>
      ) : null}
    </main>
  );
}
