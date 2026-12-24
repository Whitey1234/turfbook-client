'use client';
import { useEffect, useState } from 'react';
import api from '../../lib/api';
export default function Bookings() {
  const [items, setItems] = useState([]),
    [error, setError] = useState('');
  async function load() {
    try {
      const { data } = await api.get('/bookings');
      setItems(data.items);
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function cancel(id) {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      load();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <main className="container section">
      <h1>Bookings</h1>
      {error && <p className="message">{error}</p>}
      {items.length
        ? items.map((b) => (
            <article key={b._id} className="card stat" style={{ margin: '12px 0' }}>
              <h3>{b.turfId?.name || 'Turf booking'}</h3>
              <p>
                {b.bookingDate} · {b.startTime}–{b.endTime} · ৳{b.totalAmount}
              </p>
              <span className="tag">{b.bookingStatus}</span>
              <span className="tag">Payment: {b.paymentStatus}</span>
              {['Pending', 'Paid'].includes(b.bookingStatus) && (
                <button className="btn outline" onClick={() => cancel(b._id)}>
                  Cancel booking
                </button>
              )}
            </article>
          ))
        : !error && <p className="card stat">Loading bookings or no bookings yet.</p>}
    </main>
  );
}
