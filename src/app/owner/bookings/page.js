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
      <div className="page-head">
        <div>
          <h1>Booking requests</h1>
          <p className="muted">
            Approve paid bookings, then mark them completed after the game.
          </p>
        </div>
        <select
          className="field"
          aria-label="Filter by status"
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
        <p className="loading">Loading bookings…</p>
      ) : items.length ? (
        <div className="list">
          {items.map((b) => (
            <article key={b._id}>
              <div className="row between">
                <h3>{b.turfId?.name || 'Turf booking'}</h3>
                <div>
                  <StatusTag value={b.bookingStatus} />
                  <StatusTag label="Payment" value={b.paymentStatus} />
                </div>
              </div>
              <div className="facts">
                <b>{b.bookingDate}</b>
                <b>
                  {b.startTime} to {b.endTime}
                </b>
                <b>Tk {b.totalAmount}</b>
                <span>
                  {b.customerId?.name} ({b.customerId?.email})
                </span>
              </div>
              {b.bookingStatus === 'Paid' && (
                <div className="row" style={{ marginTop: 12 }}>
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
                <button
                  className="btn"
                  style={{ marginTop: 12 }}
                  onClick={() => transition(b._id, 'Completed')}
                >
                  Mark completed
                </button>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="empty">
          <h3>{status ? `No ${status.toLowerCase()} bookings` : 'No bookings yet'}</h3>
          <p className="muted" style={{ margin: 0 }}>
            {status
              ? 'Choose another status to see more.'
              : 'When a player books one of your turfs, it shows up here.'}
          </p>
        </div>
      )}
    </main>
  );
}
