'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../lib/api';
export default function OwnerTurfs() {
  const [items, setItems] = useState([]),
    [error, setError] = useState('');
  async function load() {
    try {
      const { data } = await api.get('/turfs/owner/mine');
      setItems(data.items);
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function remove(id) {
    if (!confirm('Delete this turf?')) return;
    try {
      await api.delete(`/turfs/${id}`);
      load();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <main className="container section">
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h1>My turfs</h1>
        <Link className="btn" href="/owner/turfs/new">
          Add turf
        </Link>
      </div>
      {error && <p className="message">{error}</p>}
      {items.length
        ? items.map((t) => (
            <article className="card stat" key={t._id}>
              <h3>{t.name}</h3>
              <p>
                {t.location} · ৳{t.pricePerHour}/hour
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <Link className="btn outline" href={`/owner/turfs/${t._id}`}>
                  Edit
                </Link>
                <button className="btn outline" onClick={() => remove(t._id)}>
                  Delete
                </button>
              </div>
            </article>
          ))
        : !error && <p className="card stat">Loading turfs or no turfs yet.</p>}
    </main>
  );
}
