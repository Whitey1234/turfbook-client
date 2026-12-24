'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../lib/api';
export default function TurfDetail() {
  const { id } = useParams(),
    router = useRouter(),
    [turf, setTurf] = useState(null),
    [date, setDate] = useState(''),
    [start, setStart] = useState('18:00'),
    [end, setEnd] = useState('19:00'),
    [availability, setAvailability] = useState(null),
    [message, setMessage] = useState('');
  useEffect(() => {
    api
      .get(`/turfs/${id}`)
      .then((r) => setTurf(r.data.turf))
      .catch((e) => setMessage(e.message));
  }, [id]);
  async function check() {
    try {
      const r = await api.get(`/turfs/${id}/availability`, { params: { date } });
      setAvailability(r.data);
      setMessage('Availability refreshed. Booking is checked again by the server.');
    } catch (e) {
      setMessage(e.message);
    }
  }
  async function book() {
    try {
      const r = await api.post('/bookings', {
        turfId: id,
        bookingDate: date,
        startTime: start,
        endTime: end,
      });
      const p = await api.post('/payments/initiate', { bookingId: r.data.booking._id });
      location.href = p.data.checkoutUrl;
    } catch (e) {
      if (e.message.includes('Authentication')) router.push(`/login?next=/turfs/${id}`);
      else setMessage(e.message);
    }
  }
  if (!turf)
    return <main className="container section">{message || 'Loading turf…'}</main>;
  return (
    <main className="container section">
      <img
        src={
          turf.images?.[0] ||
          'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1400&q=80'
        }
        alt={turf.name}
        style={{ width: '100%', height: 360, objectFit: 'cover', borderRadius: 16 }}
      />
      <div
        className="grid section"
        style={{ gridTemplateColumns: 'minmax(0,2fr) minmax(280px,1fr)' }}
      >
        <div>
          <h1>{turf.name}</h1>
          <p className="muted">
            {turf.address}, {turf.location}
          </p>
          <p>{turf.description}</p>
          <h3>Facilities</h3>
          {turf.facilities?.map((f) => (
            <span className="tag" key={f}>
              {f}
            </span>
          ))}
          <p className="muted">
            Open {turf.openingTime}–{turf.closingTime} · Owner {turf.ownerId?.name}
          </p>
        </div>
        <aside className="card stat">
          <h2>
            ৳{turf.pricePerHour}
            <small className="muted"> / hour</small>
          </h2>
          <label>
            Date
            <input
              className="field"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <button
            className="btn"
            style={{ width: '100%', marginTop: 12 }}
            onClick={check}
            disabled={!date}
          >
            Check availability
          </button>
          {availability && (
            <p className="muted">
              {availability.booked.length} reservation(s) on this date.
            </p>
          )}
          <label>
            Start
            <input
              className="field"
              type="time"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </label>
          <label>
            End
            <input
              className="field"
              type="time"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
            />
          </label>
          <button
            className="btn light"
            style={{ width: '100%', marginTop: 14 }}
            onClick={book}
            disabled={!date}
          >
            Book and pay
          </button>
          {message && <p className="message">{message}</p>}
        </aside>
      </div>
    </main>
  );
}
