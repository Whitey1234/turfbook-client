'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../lib/api';
import { useAuth } from '../../../components/AuthProvider';
import SlotPicker from '../../../components/SlotPicker';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1400&q=80';

export default function TurfDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [turf, setTurf] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [slot, setSlot] = useState({ valid: false });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get(`/turfs/${id}`)
      .then((r) => setTurf(r.data.turf))
      .catch((e) => setLoadError(e.message));
  }, [id]);

  // Book -> create a Pending booking -> ask the server for an SSLCommerz checkout URL
  // -> go to the gateway. The booking becomes Paid only after the server verifies payment.
  async function bookAndPay() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/turfs/${id}`)}`);
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const { bookingDate, startTime, endTime } = slot;
      const { data } = await api.post('/bookings', {
        turfId: id,
        bookingDate,
        startTime,
        endTime,
      });
      const payment = await api.post('/payments/initiate', {
        bookingId: data.booking._id,
      });
      window.location.href = payment.data.checkoutUrl;
    } catch (e) {
      setMessage(e.message);
      setBusy(false);
    }
  }

  if (loadError)
    return (
      <main className="container section">
        <p className="error-box">{loadError}</p>
      </main>
    );
  if (!turf)
    return (
      <main className="container section">
        <p className="loading">Loading turf…</p>
      </main>
    );

  const canBook = !user || user.role === 'Customer';

  return (
    <main className="container section">
      <img
        className="detail-hero"
        src={turf.images?.[0] || FALLBACK_IMAGE}
        alt={turf.name}
      />
      <div className="detail-layout">
        <div>
          <h1>{turf.name}</h1>
          <p className="muted">
            {turf.address}, {turf.location}
          </p>
          <div className="facts" style={{ margin: '16px 0 24px' }}>
            <span>
              Open <b>{turf.openingTime}</b> to <b>{turf.closingTime}</b>
            </span>
            {turf.ownerId?.name && (
              <span>
                Owner <b>{turf.ownerId.name}</b>
              </span>
            )}
          </div>
          <h2>About this turf</h2>
          <p>{turf.description}</p>
          <h2 style={{ marginTop: 28 }}>Facilities</h2>
          {turf.facilities?.length ? (
            <div>
              {turf.facilities.map((f) => (
                <span className="tag" key={f}>
                  {f}
                </span>
              ))}
            </div>
          ) : (
            <p className="muted">The owner has not listed facilities yet.</p>
          )}
        </div>

        <aside className="booking-panel">
          <span className="price" style={{ fontSize: '2rem' }}>
            ৳{turf.pricePerHour} <small>per hour</small>
          </span>
          {canBook ? (
            <>
              <SlotPicker turf={turf} onChange={setSlot} />
              <button
                className="btn light block"
                onClick={bookAndPay}
                disabled={!slot.valid || busy}
              >
                {busy ? 'Opening payment…' : user ? 'Book and pay' : 'Sign in to book'}
              </button>
              <p className="muted small" style={{ margin: 0 }}>
                Your hour is held for 15 minutes while you pay.
              </p>
              {message && <p className="error-box">{message}</p>}
            </>
          ) : (
            <p className="notice">Bookings are made from a customer account.</p>
          )}
        </aside>
      </div>
    </main>
  );
}
