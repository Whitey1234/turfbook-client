'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../lib/api';
import SlotPicker from '../../components/SlotPicker';
import StatusTag from '../../components/StatusTag';

// A booking can still be changed while it is Pending and not paid.
const isEditable = (b) => b.bookingStatus === 'Pending' && b.paymentStatus !== 'Paid';

function Reschedule({ booking, onDone, onClose }) {
  const [turf, setTurf] = useState(null);
  const [slot, setSlot] = useState({ valid: false });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get(`/turfs/${booking.turfId?._id}`)
      .then((r) => setTurf(r.data.turf))
      .catch((e) => setError(e.message));
  }, [booking.turfId?._id]);

  async function save() {
    setBusy(true);
    setError('');
    try {
      const { bookingDate, startTime, endTime } = slot;
      await api.patch(`/bookings/${booking._id}`, { bookingDate, startTime, endTime });
      onDone();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (error && !turf) return <p className="error-box">{error}</p>;
  if (!turf) return <p className="loading">Loading turf hours…</p>;
  return (
    <div className="panel" style={{ marginTop: 14, maxWidth: 520 }}>
      <h3>Pick a new time</h3>
      <SlotPicker turf={turf} initial={booking} ignore={booking} onChange={setSlot} />
      {error && <p className="error-box">{error}</p>}
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn" disabled={!slot.valid || busy} onClick={save}>
          {busy ? 'Saving…' : 'Save new time'}
        </button>
        <button className="btn outline" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

export default function Bookings() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  async function load() {
    setError('');
    try {
      const { data } = await api.get('/bookings');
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

  async function run(action) {
    setError('');
    try {
      await action();
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  const cancel = (id) =>
    confirm('Cancel this booking?') && run(() => api.patch(`/bookings/${id}/cancel`));
  const remove = (id) =>
    confirm('Delete this booking? This cannot be undone.') &&
    run(() => api.delete(`/bookings/${id}`));
  const payNow = (id) =>
    run(async () => {
      const { data } = await api.post('/payments/initiate', { bookingId: id });
      window.location.href = data.checkoutUrl;
    });

  return (
    <main className="container section">
      <div className="page-head">
        <div>
          <h1>My bookings</h1>
          <p className="muted">
            Every game you booked, with its payment and approval status.
          </p>
        </div>
        <Link className="btn outline" href="/turfs">
          Book another turf
        </Link>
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
                <span>
                  <b>{b.bookingDate}</b>
                </span>
                <span>
                  <b>
                    {b.startTime} to {b.endTime}
                  </b>
                </span>
                <span>
                  <b>Tk {b.totalAmount}</b>
                </span>
              </div>
              {b.cancelReason && (
                <p className="muted small" style={{ margin: '6px 0 0' }}>
                  {b.cancelReason}
                </p>
              )}
              <div className="row" style={{ marginTop: 12 }}>
                {isEditable(b) && (
                  <>
                    <button className="btn light" onClick={() => payNow(b._id)}>
                      Pay now
                    </button>
                    <button
                      className="btn outline"
                      onClick={() => setEditing(editing === b._id ? null : b._id)}
                    >
                      Change time
                    </button>
                  </>
                )}
                {['Pending', 'Paid'].includes(b.bookingStatus) && (
                  <button className="btn outline" onClick={() => cancel(b._id)}>
                    Cancel booking
                  </button>
                )}
                {b.paymentStatus !== 'Paid' &&
                  ['Pending', 'Cancelled'].includes(b.bookingStatus) && (
                    <button className="btn danger" onClick={() => remove(b._id)}>
                      Delete
                    </button>
                  )}
              </div>
              {editing === b._id && (
                <Reschedule
                  booking={b}
                  onClose={() => setEditing(null)}
                  onDone={() => {
                    setEditing(null);
                    load();
                  }}
                />
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="empty">
          <h3>No bookings yet</h3>
          <p className="muted">
            Find a turf, pick a free hour and your booking shows up here.
          </p>
          <Link className="btn" href="/turfs">
            Find a turf
          </Link>
        </div>
      )}
    </main>
  );
}
