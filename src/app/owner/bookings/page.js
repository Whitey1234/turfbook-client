'use client';
import { useEffect, useState } from 'react';
import api from '../../../lib/api';
import StatusTag from '../../../components/StatusTag';

const filters = ['', 'Pending', 'Paid', 'Approved', 'Completed', 'Rejected', 'Cancelled'];

// Owner moves bookings along: Paid -> Approved / Rejected, Approved -> Completed.
// The server enforces these same rules; buttons only appear when the move is allowed.
export default function OwnerBookings() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load(nextStatus = status) {
    setLoading(true);
    setError('');
    try {
      const r = await api.get('/bookings', {
        params: { status: nextStatus || undefined },
      });
      setItems(r.data.items);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function transition(id, next) {
    try {
      await api.patch(`/bookings/${id}/status`, { status: next });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <main className="container section">
      <div className="row between">
        <h1>Booking requests</h1>
        <select
          className="field"
          style={{ maxWidth: 200 }}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            load(e.target.value);
          }}
        >
          {filters.map((f) => (
            <option key={f} value={f}>
              {f || 'All statuses'}
            </option>
          ))}
        </select>
      </div>
      {error && <p className="error-box">{error}</p>}
      {loading ? (
        <p className="muted">Loading bookings…</p>
      ) : items.length ? (
        items.map((b) => (
          <article className="card stat" key={b._id} style={{ margin: '12px 0' }}>
            <div className="row between">
              <h3 style={{ margin: 0 }}>{b.turfId?.name || 'Turf booking'}</h3>
              <div>
                <StatusTag value={b.bookingStatus} />
                <StatusTag label="Payment" value={b.paymentStatus} />
              </div>
            </div>
            <p>
              {b.bookingDate} · {b.startTime}–{b.endTime} · ৳{b.totalAmount} ·{' '}
              {b.customerId?.name} ({b.customerId?.email})
            </p>
            {b.bookingStatus === 'Paid' && (
              <div className="row">
                <button className="btn" onClick={() => transition(b._id, 'Approved')}>
                  Approve
                </button>
                <button
                  className="btn danger"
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
      ) : (
        <p className="card stat">
          No bookings {status ? `with status ${status}` : 'yet'}.
        </p>
      )}
    </main>
  );
}
