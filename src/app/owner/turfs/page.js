'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../lib/api';

export default function OwnerTurfs() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/turfs/owner/mine');
      setItems(data.items);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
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
      <div className="row between">
        <h1>My turfs</h1>
        <Link className="btn" href="/owner/turfs/new">
          Add turf
        </Link>
      </div>
      {error && <p className="error-box">{error}</p>}
      {loading ? (
        <p className="muted">Loading turfs…</p>
      ) : items.length ? (
        <div className="grid">
          {items.map((t) => (
            <article className="card stat" key={t._id}>
              <h3>{t.name}</h3>
              <p>
                {t.location} · ৳{t.pricePerHour}/hour · {t.openingTime}–{t.closingTime}
              </p>
              <div className="row">
                <Link className="btn outline" href={`/owner/turfs/${t._id}`}>
                  Edit
                </Link>
                <button className="btn danger" onClick={() => remove(t._id)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        !error && (
          <div className="card stat">
            <p>You have not added a turf yet.</p>
            <Link className="btn" href="/owner/turfs/new">
              Add your first turf
            </Link>
          </div>
        )
      )}
    </main>
  );
}
