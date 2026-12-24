'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import api from '../../lib/api';

const PAGE_SIZE = 9;
const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=900&q=80';

// All filters live in the URL (?search=&location=&minPrice=&maxPrice=&sort=&page=)
// so a reload or a shared link shows the same results.
// The server does the searching, filtering, sorting and paging, not the browser.
function TurfList() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [form, setForm] = useState({
    search: params.get('search') || '',
    location: params.get('location') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    sort: params.get('sort') || 'newest',
  });
  const [result, setResult] = useState({ items: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const query = Object.fromEntries(params.entries());
    api
      .get('/turfs', { params: { ...query, page, limit: PAGE_SIZE } })
      .then(({ data }) => !cancelled && setResult(data))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    // Ignore a slow old response if the user already changed the filters.
    return () => {
      cancelled = true;
    };
  }, [params, page]);

  function updateUrl(values) {
    const query = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => {
      if (value && !(key === 'sort' && value === 'newest')) query.set(key, value);
    });
    router.push(`${pathname}?${query.toString()}`);
  }

  // Paging keeps the filters that are already applied (in the URL), not unsent form edits.
  function goToPage(n) {
    const query = new URLSearchParams(params);
    if (n > 1) query.set('page', String(n));
    else query.delete('page');
    router.push(`${pathname}?${query.toString()}`);
  }

  function submit(e) {
    e.preventDefault();
    if (form.minPrice && form.maxPrice && Number(form.minPrice) > Number(form.maxPrice)) {
      setError('Minimum price cannot be more than maximum price');
      return;
    }
    updateUrl(form);
  }

  function reset() {
    const empty = {
      search: '',
      location: '',
      minPrice: '',
      maxPrice: '',
      sort: 'newest',
    };
    setForm(empty);
    updateUrl(empty);
  }

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <main className="container section">
      <div className="page-head">
        <div>
          <h1>Find a turf</h1>
          <p className="muted">
            Compare areas, prices and facilities, then pick a free hour.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="filters" role="search">
        <input
          className="field"
          placeholder="Turf name"
          aria-label="Turf name"
          value={form.search}
          onChange={change('search')}
        />
        <input
          className="field"
          placeholder="Area"
          aria-label="Area"
          value={form.location}
          onChange={change('location')}
        />
        <input
          className="field"
          type="number"
          min="0"
          placeholder="Min ৳"
          aria-label="Minimum price per hour"
          value={form.minPrice}
          onChange={change('minPrice')}
        />
        <input
          className="field"
          type="number"
          min="0"
          placeholder="Max ৳"
          aria-label="Maximum price per hour"
          value={form.maxPrice}
          onChange={change('maxPrice')}
        />
        <select
          className="field"
          aria-label="Sort by"
          value={form.sort}
          onChange={change('sort')}
        >
          <option value="newest">Newest first</option>
          <option value="price_asc">Cheapest first</option>
          <option value="price_desc">Most expensive first</option>
        </select>
        <button className="btn">Search</button>
      </form>

      {loading ? (
        <p className="loading">Loading turfs…</p>
      ) : error ? (
        <p className="error-box">{error}</p>
      ) : result.items.length ? (
        <>
          <div className="row between" style={{ marginBottom: 12 }}>
            <span className="muted">
              {result.total} {result.total === 1 ? 'turf' : 'turfs'}
            </span>
            {params.toString() && (
              <button type="button" className="btn outline" onClick={reset}>
                Clear filters
              </button>
            )}
          </div>
          <div className="turf-grid">
            {result.items.map((t) => (
              <Link className="turf-card" href={`/turfs/${t._id}`} key={t._id}>
                <img src={t.images?.[0] || FALLBACK_IMAGE} alt="" loading="lazy" />
                <div className="body">
                  <h3>{t.name}</h3>
                  <span className="muted">{t.location}</span>
                  <span className="price">
                    ৳{t.pricePerHour} <small>per hour</small>
                  </span>
                  <div>
                    {t.facilities?.slice(0, 3).map((f) => (
                      <span key={f} className="tag">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {result.pages > 1 && (
            <div className="pager">
              <button
                className="btn outline"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                Previous
              </button>
              <span className="num">
                Page {page} of {result.pages}
              </span>
              <button
                className="btn outline"
                disabled={page >= result.pages}
                onClick={() => goToPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty">
          <h3>No turf matches these filters</h3>
          <p className="muted">Try another area or a wider price range.</p>
          <button className="btn outline" onClick={reset}>
            Clear filters
          </button>
        </div>
      )}
    </main>
  );
}

// useSearchParams needs a Suspense boundary in the Next.js App Router.
export default function TurfsPage() {
  return (
    <Suspense
      fallback={
        <main className="container section">
          <p className="loading">Loading turfs…</p>
        </main>
      }
    >
      <TurfList />
    </Suspense>
  );
}
