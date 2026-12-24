'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import api from '../../../lib/api';
import { useAuth } from '../../../components/AuthProvider';
import StatusTag from '../../../components/StatusTag';

const sections = {
  users: {
    title: 'Users',
    endpoint: '/users',
    hint: 'Change a role or block an account. Blocked users cannot sign in.',
  },
  turfs: {
    title: 'Turfs',
    endpoint: '/turfs/admin/all',
    hint: 'Every turf listed by every owner.',
  },
  bookings: {
    title: 'Bookings',
    endpoint: '/bookings',
    hint: 'All bookings with their payment status.',
  },
  payments: {
    title: 'Payments',
    endpoint: '/payments',
    hint: 'Every SSLCommerz transaction. Needs refund means the slot was gone when the money arrived.',
  },
};

function UserRow({ u, me, act }) {
  return (
    <article className="row between">
      <div>
        <h3>{u.name}</h3>
        <div className="facts">
          <span>{u.email}</span>
        </div>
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
      <div className="page-head">
        <div>
          <h1>{config.title}</h1>
          <p className="muted">{config.hint}</p>
        </div>
        <span className="muted small">{loading ? '' : `${items.length} shown`}</span>
      </div>
      <nav className="tabs" aria-label="Admin sections">
        {Object.entries(sections).map(([key, s]) => (
          <Link
            key={key}
            className={key === section ? 'active' : ''}
            aria-current={key === section ? 'page' : undefined}
            href={`/admin/${key}`}
          >
            {s.title}
          </Link>
        ))}
      </nav>

      {(section === 'users' || section === 'turfs') && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(currentQuery());
          }}
          className="row"
          style={{ marginBottom: 18 }}
          role="search"
        >
          <input
            className="field"
            style={{ maxWidth: 320 }}
            aria-label="Search"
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
              aria-label="Filter by role"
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
        <p className="loading">Loading {config.title.toLowerCase()}…</p>
      ) : !items.length ? (
        <div className="empty">
          <h3>No {config.title.toLowerCase()} found</h3>
          <p className="muted" style={{ margin: 0 }}>
            {search || role ? 'Try a different search.' : 'Nothing has been added yet.'}
          </p>
        </div>
      ) : (
        <div className="list">
          {items.map((x) => {
            if (section === 'users')
              return <UserRow key={x._id} u={x} me={me} act={act} />;
            if (section === 'turfs')
              return (
                <article className="row between" key={x._id}>
                  <div>
                    <h3>{x.name}</h3>
                    <div className="facts">
                      <span>{x.location}</span>
                      <b>Tk {x.pricePerHour} per hour</b>
                      {!x.isActive && <StatusTag value="Inactive" />}
                    </div>
                  </div>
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
                <article className="row between" key={x._id}>
                  <div>
                    <h3>{x.turfId?.name || 'Turf'}</h3>
                    <div className="facts">
                      <b>{x.bookingDate}</b>
                      <b>
                        {x.startTime} to {x.endTime}
                      </b>
                      <b>Tk {x.totalAmount}</b>
                      <span>{x.customerId?.email}</span>
                    </div>
                  </div>
                  <span className="row" style={{ gap: 4 }}>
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
              <article className="row between" key={x._id}>
                <div>
                  <h3 className="num">Tk {x.amount}</h3>
                  <div className="facts">
                    <span>{new Date(x.createdAt).toLocaleString()}</span>
                    <span>{x.transactionId}</span>
                  </div>
                </div>
                <span className="row" style={{ gap: 4 }}>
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
