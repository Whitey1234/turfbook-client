'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../lib/api';
import { useAuth } from '../../../components/AuthProvider';
import { dashboardPath, menuByRole } from '../../../lib/roles';
import StatusTag from '../../../components/StatusTag';

const labels = {
  users: 'Users',
  customers: 'Customers',
  owners: 'Turf owners',
  turfs: 'Turfs',
  bookings: 'Bookings',
  total: 'Bookings',
  pending: 'Pending',
  paid: 'Paid',
  approved: 'Approved',
  completed: 'Completed',
  cancelled: 'Cancelled',
  revenue: 'Revenue',
};

// Which numbers to draw as a bar chart for each role.
const chartKeys = {
  admin: ['customers', 'owners', 'turfs', 'bookings', 'pending'],
  owner: ['bookings', 'pending', 'approved', 'completed'],
  customer: ['total', 'pending', 'paid', 'completed', 'cancelled'],
};

function BarChart({ stats, keys }) {
  const max = Math.max(1, ...keys.map((k) => stats[k] || 0));
  return (
    <div className="card stat bars">
      <h3 style={{ margin: 0 }}>Overview</h3>
      {keys.map((k) => (
        <div className="bar-row" key={k}>
          <span className="muted">{labels[k] || k}</span>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ width: `${((stats[k] || 0) / max) * 100}%` }}
            />
          </div>
          <b>{stats[k] || 0}</b>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { role } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  // The URL says /dashboard/<role>. If it is not the user's own role, send them home.
  const ownPath = dashboardPath(user.role);
  const ownRole = ownPath.split('/').pop();

  const load = useCallback(async () => {
    setError('');
    try {
      const result = await api.get(`/dashboard/${ownRole}`);
      setData(result.data);
    } catch (e) {
      setError(e.message);
    }
  }, [ownRole]);

  useEffect(() => {
    if (role !== ownRole) {
      router.replace(ownPath);
      return;
    }
    load();
  }, [role, ownRole, ownPath, router, load]);

  async function approve(id) {
    try {
      await api.patch(`/bookings/${id}/status`, { status: 'Approved' });
      await load(); // fetch fresh numbers so the list and stats update
    } catch (e) {
      setError(e.message);
    }
  }

  if (error)
    return (
      <main className="container section">
        <p className="error-box">{error}</p>
        <button className="btn outline" onClick={load}>
          Try again
        </button>
      </main>
    );
  if (!data || role !== ownRole)
    return (
      <main className="container section">
        <p className="muted">Loading dashboard…</p>
      </main>
    );

  return (
    <main className="container section">
      <div className="row between">
        <div>
          <p className="tag">{user.role} dashboard</p>
          <h1 style={{ margin: '6px 0' }}>Hi, {user.name}</h1>
        </div>
        <div className="row">
          {menuByRole[user.role]
            .filter((m) => m.href !== ownPath)
            .map((m) => (
              <Link key={m.href} className="btn outline" href={m.href}>
                {m.label}
              </Link>
            ))}
        </div>
      </div>

      <div
        className="grid"
        style={{
          gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
          margin: '22px 0',
        }}
      >
        {Object.entries(data.stats).map(([k, v]) => (
          <article className="card stat" key={k}>
            <span className="muted">{labels[k] || k}</span>
            <h2 style={{ margin: '6px 0 0' }}>{k === 'revenue' ? `৳${v}` : v}</h2>
          </article>
        ))}
      </div>

      <BarChart stats={data.stats} keys={chartKeys[ownRole]} />

      <h2>Recent bookings</h2>
      {data.recentBookings?.length ? (
        <div className="grid">
          {data.recentBookings.map((b) => (
            <article className="card stat row between" key={b._id}>
              <span>
                {b.bookingDate} · {b.startTime}–{b.endTime} · ৳{b.totalAmount}
              </span>
              <span className="row">
                <StatusTag value={b.bookingStatus} />
                <StatusTag label="Payment" value={b.paymentStatus} />
                {ownRole === 'owner' && b.bookingStatus === 'Paid' && (
                  <button className="btn" onClick={() => approve(b._id)}>
                    Approve
                  </button>
                )}
              </span>
            </article>
          ))}
        </div>
      ) : (
        <p className="card stat">No bookings yet.</p>
      )}

      {ownRole === 'admin' && (
        <>
          <h2>Recent payments</h2>
          {data.recentPayments?.length ? (
            <div className="grid">
              {data.recentPayments.map((p) => (
                <article className="card stat row between" key={p._id}>
                  <span className="muted">{p.transactionId}</span>
                  <span className="row">
                    ৳{p.amount} <StatusTag value={p.paymentStatus} />
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <p className="card stat">No payments yet.</p>
          )}
        </>
      )}
    </main>
  );
}
