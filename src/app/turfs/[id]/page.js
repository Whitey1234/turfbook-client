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
        <p className="muted">Loading turf…</p>
      </main>
    );

  const canBook = !user || user.role === 'Customer';

  return (
    <main className="container section">
      <img
        src={turf.images?.[0] || FALLBACK_IMAGE}
        alt={turf.name}
        style={{
          width: '100%',
          height: 'min(360px, 50vw)',
          objectFit: 'cover',
          borderRadius: 16,
        }}
      />
      <div
        className="grid section"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}
      >
        <div>
          <h1>{turf.name}</h1>
          <p className="muted">
            {turf.address}, {turf.location}
          </p>
          <p>{turf.description}</p>
          <h3>Facilities</h3>
          {turf.facilities?.length ? (
            turf.facilities.map((f) => (
              <span className="tag" key={f}>
                {f}
              </span>
            ))
          ) : (
            <p className="muted">No facilities listed.</p>
          )}
          <p className="muted">
            Open {turf.openingTime}–{turf.closingTime} · Owner {turf.ownerId?.name}
          </p>
        </div>

        <aside className="card stat">
          <h2>
            ৳{turf.pricePerHour}
            <small className="muted"> / hour</small>
          </h2>
          {canBook ? (
            <>
              <SlotPicker turf={turf} onChange={setSlot} />
              <button
                className="btn light"
                style={{ width: '100%', marginTop: 14 }}
                onClick={bookAndPay}
                disabled={!slot.valid || busy}
              >
                {busy
                  ? 'Redirecting to payment…'
                  : user
                    ? 'Book and pay'
                    : 'Sign in to book'}
              </button>
              <p className="muted" style={{ fontSize: 13 }}>
                Unpaid bookings hold the slot for 15 minutes.
              </p>
              {message && <p className="error-box">{message}</p>}
            </>
          ) : (
            <p className="muted">Only customer accounts can book a turf.</p>
          )}
        </aside>
      </div>
    </main>
  );
}
