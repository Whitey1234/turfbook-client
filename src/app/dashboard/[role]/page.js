'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../lib/api';
import Link from 'next/link';
export default function Dashboard() {
  const { role } = useParams(),
    router = useRouter(),
    [data, setData] = useState(null),
    [error, setError] = useState('');
  useEffect(() => {
    async function load() {
      try {
        const me = await api.get('/auth/me'),
          actual =
            me.data.user.role === 'Turf Owner'
              ? 'owner'
              : me.data.user.role.toLowerCase();
        if (role !== actual) {
          router.replace(`/dashboard/${actual}`);
          return;
        }
        const result = await api.get(`/dashboard/${role}`);
        setData(result.data);
      } catch (e) {
        setError(e.message);
        if (e.message.includes('Authentication')) router.push('/login');
      }
    }
    load();
  }, [role, router]);
  if (error)
    return (
      <main className="container section">
        <p className="message">{error}</p>
      </main>
    );
  if (!data) return <main className="container section">Loading dashboard…</main>;
  return (
    <main className="container section">
      <div
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <div>
          <p className="tag">{role} dashboard</p>
          <h1>Overview</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link className="btn outline" href="/bookings">
            My bookings
          </Link>
          {role === 'owner' && (
            <Link className="btn" href="/owner/turfs/new">
              Add turf
            </Link>
          )}
        </div>
      </div>
      <div
        className="grid"
        style={{
          gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))',
          margin: '22px 0',
        }}
      >
        {Object.entries(data.stats).map(([k, v]) => (
          <article className="card stat" key={k}>
            <span className="muted" style={{ textTransform: 'capitalize' }}>
              {k}
            </span>
            <h2>{k === 'revenue' ? `৳${v}` : v}</h2>
          </article>
        ))}
      </div>
      <h2>Recent bookings</h2>
      {data.recentBookings?.length ? (
        <div className="grid">
          {data.recentBookings.map((b) => (
            <article className="card stat" key={b._id}>
              <b>{b.turfId?.name || 'Turf booking'}</b>
              <span className="muted">
                {' '}
                {b.bookingDate} · {b.startTime}–{b.endTime} · {b.bookingStatus}
              </span>
              {role === 'owner' && b.bookingStatus === 'Paid' && (
                <button
                  className="btn"
                  onClick={async () => {
                    await api.patch(`/bookings/${b._id}/status`, { status: 'Approved' });
                    router.refresh();
                  }}
                >
                  Approve booking
                </button>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="card stat">No bookings yet.</p>
      )}
    </main>
  );
}
