'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../lib/api';
export default function Turfs() {
  const [items, setItems] = useState([]),
    [query, setQuery] = useState(''),
    [location, setLocation] = useState(''),
    [busy, setBusy] = useState(true),
    [error, setError] = useState('');
  async function load() {
    setBusy(true);
    setError('');
    try {
      const { data } = await api.get('/turfs', {
        params: { search: query || undefined, location: location || undefined },
      });
      setItems(data.items);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <main className="container section">
      <h1>Find your turf</h1>
      <p className="muted">Search pitches and compare facilities and hourly rates.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
        className="grid"
        style={{
          gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
          margin: '24px 0',
        }}
      >
        <input
          className="field"
          placeholder="Turf name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <input
          className="field"
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <button className="btn">Search turfs</button>
      </form>
      {busy ? (
        <p>Loading turfs…</p>
      ) : error ? (
        <p className="message">{error}</p>
      ) : items.length ? (
        <div
          className="grid"
          style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}
        >
          {items.map((t) => (
            <Link className="card" href={`/turfs/${t._id}`} key={t._id}>
              <img
                src={
                  t.images?.[0] ||
                  'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=900&q=80'
                }
                alt={t.name}
                style={{ width: '100%', height: 190, objectFit: 'cover' }}
              />
              <div style={{ padding: 18 }}>
                <h3>{t.name}</h3>
                <p className="muted">{t.location}</p>
                <p>
                  <b>৳{t.pricePerHour}</b> / hour
                </p>
                {t.facilities?.slice(0, 3).map((f) => (
                  <span key={f} className="tag">
                    {f}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="card stat">No turfs match this search yet.</p>
      )}
    </main>
  );
}
