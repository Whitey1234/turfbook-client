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
    <div className="panel bars">
      <h3 style={{ margin: 0 }}>At a glance</h3>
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
        <p className="loading">Loading dashboard…</p>
      </main>
    );

  const showApprove = (b) => ownRole === 'owner' && b.bookingStatus === 'Paid';

  return (
    <main className="container section">
      <div className="page-head">
        <div>
          <h1>Hi, {user.name.split(' ')[0]}</h1>
          <p className="muted">
            {ownRole === 'admin'
              ? 'Everything happening on TurfBook today.'
              : ownRole === 'owner'
                ? 'Your turfs, bookings and earnings.'
                : 'Your games and payments.'}
          </p>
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

      <div className="stats">
        {Object.entries(data.stats).map(([k, v]) => (
          <div key={k}>
            <span className="muted small">{labels[k] || k}</span>
            <div className="value">{k === 'revenue' ? `Tk ${v}` : v}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <BarChart stats={data.stats} keys={chartKeys[ownRole]} />

        <div>
          <h2>Recent bookings</h2>
          {data.recentBookings?.length ? (
            <div className="list">
              {data.recentBookings.map((b) => (
                <div className="row between" key={b._id}>
                  <span className="facts">
                    <b>{b.bookingDate}</b>
                    <span>
                      {b.startTime} to {b.endTime}
                    </span>
                    <span>Tk {b.totalAmount}</span>
                  </span>
                  <span className="row" style={{ gap: 4 }}>
                    <StatusTag value={b.bookingStatus} />
                    <StatusTag label="Payment" value={b.paymentStatus} />
                    {showApprove(b) && (
                      <button className="btn" onClick={() => approve(b._id)}>
                        Approve
                      </button>
                    )}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty">
              <h3>No bookings yet</h3>
              <p className="muted" style={{ margin: 0 }}>
                {ownRole === 'customer'
                  ? 'Book a turf and it will show up here.'
                  : 'New bookings will show up here as soon as they are made.'}
              </p>
            </div>
          )}

          {ownRole === 'admin' && (
            <>
              <h2 style={{ marginTop: 28 }}>Recent payments</h2>
              {data.recentPayments?.length ? (
                <div className="list">
                  {data.recentPayments.map((p) => (
                    <div className="row between" key={p._id}>
                      <span className="muted small num">{p.transactionId}</span>
                      <span className="row" style={{ gap: 6 }}>
                        <b className="num">Tk {p.amount}</b>
                        <StatusTag value={p.paymentStatus} />
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty">
                  <p className="muted" style={{ margin: 0 }}>
                    No payments yet.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
