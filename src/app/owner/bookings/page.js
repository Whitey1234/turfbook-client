'use client';
import { useEffect, useState } from 'react';
import api from '../../../lib/api';
export default function OwnerBookings() {
  const [items, setItems] = useState([]),
    [error, setError] = useState('');
  async function load() {
    try {
      const r = await api.get('/bookings');
      setItems(r.data.items);
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function transition(id, status) {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      load();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <main className="container section">
      <h1>Manage bookings</h1>
      {error && <p className="message">{error}</p>}
      {items.length
        ? items.map((b) => (
            <article className="card stat" key={b._id}>
              <h3>{b.turfId?.name || 'Turf booking'}</h3>
              <p>
                {b.bookingDate} · {b.startTime}–{b.endTime} · {b.bookingStatus} · Payment{' '}
                {b.paymentStatus}
              </p>
              {b.bookingStatus === 'Paid' && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn" onClick={() => transition(b._id, 'Approved')}>
                    Approve
                  </button>
                  <button
                    className="btn outline"
                    onClick={() => transition(b._id, 'Rejected')}
                  >
                    Reject
                  </button>
                </div>
              )}
              {b.bookingStatus === 'Approved' && (
                <button className="btn" onClick={() => transition(b._id, 'Completed')}>
                  Mark completed
                </button>
              )}
            </article>
          ))
        : !error && <p className="card stat">Loading bookings or none yet.</p>}
    </main>
  );
}
