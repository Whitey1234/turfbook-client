'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import api from '../../../lib/api';
import { useAuth } from '../../../components/AuthProvider';
import StatusTag from '../../../components/StatusTag';

const sections = {
  users: { title: 'Users', endpoint: '/users' },
  turfs: { title: 'Turfs', endpoint: '/turfs/admin/all' },
  bookings: { title: 'Bookings', endpoint: '/bookings' },
  payments: { title: 'Payments', endpoint: '/payments' },
};

function UserRow({ u, me, act }) {
  return (
    <article className="card stat row between">
      <div>
        <b>{u.name}</b> <span className="muted">{u.email}</span>
        <div>
          <StatusTag value={u.role} />
          {u.isBlocked && <StatusTag value="Blocked" />}
        </div>
      </div>
      {u._id === me.id ? (
        <span className="muted">This is you</span>
      ) : (
        <div className="row">
          <select
            className="field"
            style={{ width: 150 }}
            value={u.role}
            onChange={(e) =>
              act('patch', `/users/${u._id}/role`, { role: e.target.value })
            }
          >
            <option>Customer</option>
            <option>Turf Owner</option>
            <option>Admin</option>
          </select>
          <button
            className={u.isBlocked ? 'btn outline' : 'btn danger'}
            onClick={() =>
              act('patch', `/users/${u._id}/${u.isBlocked ? 'unblock' : 'block'}`)
            }
          >
            {u.isBlocked ? 'Unblock' : 'Block'}
          </button>
        </div>
      )}
    </article>
  );
}

export default function AdminSection() {
  const { section } = useParams();
  const { user: me } = useAuth();
  const config = sections[section];
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(
    async (query = {}) => {
      if (!config) return;
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(config.endpoint, {
          params: { limit: 100, ...query },
        });
        setItems(data.items || []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    },
    [config]
  );

  useEffect(() => {
    setSearch('');
    setRole('');
    load();
  }, [load]);

  const currentQuery = () => ({ search: search || undefined, role: role || undefined });

  async function act(method, path, body) {
    if (method === 'delete' && !confirm('Delete this record? This cannot be undone.'))
      return;
    try {
      await api[method](path, body);
      load(currentQuery());
    } catch (e) {
      setError(e.message);
    }
  }

  if (!config)
    return (
      <main className="container section">
        <p className="error-box">Unknown section.</p>
      </main>
    );

  return (
    <main className="container section">
      <nav className="row" style={{ marginBottom: 12 }}>
        {Object.entries(sections).map(([key, s]) => (
          <Link
            key={key}
            className={key === section ? 'btn' : 'btn outline'}
            href={`/admin/${key}`}
          >
            {s.title}
          </Link>
        ))}
      </nav>
      <h1>Admin · {config.title}</h1>

      {(section === 'users' || section === 'turfs') && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(currentQuery());
          }}
          className="row"
          style={{ margin: '18px 0' }}
        >
          <input
            className="field"
            style={{ maxWidth: 320 }}
            placeholder={
              section === 'users' ? 'Search name or email' : 'Search turf name'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {section === 'users' && (
            <select
              className="field"
              style={{ maxWidth: 180 }}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="">All roles</option>
              <option>Customer</option>
              <option>Turf Owner</option>
              <option>Admin</option>
            </select>
          )}
          <button className="btn">Search</button>
        </form>
      )}

      {error && <p className="error-box">{error}</p>}
      {loading ? (
        <p className="muted">Loading {config.title.toLowerCase()}…</p>
      ) : !items.length ? (
        <p className="card stat">No {config.title.toLowerCase()} found.</p>
      ) : (
        <div className="grid">
          {items.map((x) => {
            if (section === 'users')
              return <UserRow key={x._id} u={x} me={me} act={act} />;
            if (section === 'turfs')
              return (
                <article className="card stat row between" key={x._id}>
                  <span>
                    <b>{x.name}</b> <span className="muted">{x.location}</span> · ৳
                    {x.pricePerHour}/hour {!x.isActive && <StatusTag value="Inactive" />}
                  </span>
                  <button
                    className="btn danger"
                    onClick={() => act('delete', `/turfs/${x._id}`)}
                  >
                    Delete
                  </button>
                </article>
              );
            if (section === 'bookings')
              return (
                <article className="card stat row between" key={x._id}>
                  <span>
                    <b>{x.turfId?.name || 'Turf'}</b> · {x.bookingDate} {x.startTime}–
                    {x.endTime} · ৳{x.totalAmount} ·{' '}
                    <span className="muted">{x.customerId?.email}</span>
                  </span>
                  <span className="row">
                    <StatusTag value={x.bookingStatus} />
                    <StatusTag label="Payment" value={x.paymentStatus} />
                    <button
                      className="btn danger"
                      onClick={() => act('delete', `/bookings/${x._id}`)}
                    >
                      Delete
                    </button>
                  </span>
                </article>
              );
            return (
              <article className="card stat row between" key={x._id}>
                <span>
                  <b>৳{x.amount}</b> {x.currency} ·{' '}
                  <span className="muted">{x.transactionId}</span> ·{' '}
                  {new Date(x.createdAt).toLocaleString()}
                </span>
                <span className="row">
                  <StatusTag value={x.paymentStatus} />
                  {x.needsRefund && <StatusTag value="Needs refund" />}
                </span>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
