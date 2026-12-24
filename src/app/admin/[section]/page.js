'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../lib/api';
const sections = ['users', 'turfs', 'bookings', 'payments'];
export default function AdminSection() {
  const { section } = useParams(),
    router = useRouter(),
    [items, setItems] = useState([]),
    [query, setQuery] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(true);
  async function load() {
    setBusy(true);
    try {
      await api.get('/auth/me');
      if (!sections.includes(section)) throw new Error('Unknown management section');
      const endpoint =
        section === 'users'
          ? '/users'
          : section === 'turfs'
            ? '/turfs/admin/all'
            : `/${section}`;
      const { data } = await api.get(endpoint, {
        params: { search: query || undefined, page: 1, limit: 50 },
      });
      setItems(data.items || []);
    } catch (e) {
      setError(e.message);
      if (e.message.includes('Authentication')) router.push('/login');
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    load();
  }, [section]);
  async function act(path, body) {
    try {
      await api.patch(path, body);
      load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function remove(id) {
    if (!window.confirm('Delete this record? This cannot be undone.')) return;
    try {
      await api.delete(`/turfs/${id}`);
      load();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <main className="container section">
      <nav className="navlinks">
        {sections.map((s) => (
          <Link className="btn outline" key={s} href={`/admin/${s}`}>
            {s}
          </Link>
        ))}
      </nav>
      <h1>Admin · {section}</h1>
      {section === 'users' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          style={{ display: 'flex', gap: 8, margin: '18px 0' }}
        >
          <input
            className="field"
            placeholder="Search name or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn">Search</button>
        </form>
      )}
      {error && <p className="message">{error}</p>}
      {busy ? (
        <p>Loading…</p>
      ) : items.length ? (
        <div className="grid">
          {items.map((x) => (
            <article className="card stat" key={x._id}>
              <b>{x.name || x.transactionId || `Booking ${x._id}`}</b>
              <p className="muted">
                {x.email ||
                  x.location ||
                  x.bookingStatus ||
                  x.paymentStatus ||
                  x.bookingDate}
              </p>
              {section === 'users' && (
                <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  <select
                    className="field"
                    defaultValue={x.role}
                    onChange={(e) =>
                      act(`/users/${x._id}/role`, { role: e.target.value })
                    }
                  >
                    <option>Customer</option>
                    <option>Turf Owner</option>
                    <option>Admin</option>
                  </select>
                  <button
                    className="btn outline"
                    onClick={() =>
                      act(`/users/${x._id}/${x.isBlocked ? 'unblock' : 'block'}`)
                    }
                  >
                    {x.isBlocked ? 'Unblock' : 'Block'}
                  </button>
                </div>
              )}
              {section === 'turfs' && (
                <button className="btn outline" onClick={() => remove(x._id)}>
                  Delete turf
                </button>
              )}
              {section === 'bookings' && (
                <p>
                  {x.startTime}–{x.endTime} · ৳{x.totalAmount} · {x.paymentStatus}
                </p>
              )}
              {section === 'payments' && (
                <p>
                  ৳{x.amount} · {x.currency} · {x.paymentStatus}
                </p>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="card stat">No {section} found.</p>
      )}
    </main>
  );
}
