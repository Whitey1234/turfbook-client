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
      <div className="page-head">
        <div>
          <h1>My turfs</h1>
          <p className="muted">
            Hours and prices here are what players see when they book.
          </p>
        </div>
        <Link className="btn" href="/owner/turfs/new">
          Add turf
        </Link>
      </div>
      {error && <p className="error-box">{error}</p>}
      {loading ? (
        <p className="loading">Loading turfs…</p>
      ) : items.length ? (
        <div className="list">
          {items.map((t) => (
            <article className="row between" key={t._id}>
              <div>
                <h3>{t.name}</h3>
                <div className="facts">
                  <span>{t.location}</span>
                  <b>Tk {t.pricePerHour} per hour</b>
                  <span>
                    {t.openingTime} to {t.closingTime}
                  </span>
                </div>
              </div>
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
          <div className="empty">
            <h3>No turfs yet</h3>
            <p className="muted">
              Add your turf with its hours and price to start taking bookings.
            </p>
            <Link className="btn" href="/owner/turfs/new">
              Add your first turf
            </Link>
          </div>
        )
      )}
    </main>
  );
}
