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
      <h1>Find your turf</h1>
      <p className="muted">Search pitches and compare facilities and hourly rates.</p>

      <form
        onSubmit={submit}
        className="grid"
        style={{
          gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
          margin: '24px 0',
        }}
      >
        <input
          className="field"
          placeholder="Turf name"
          value={form.search}
          onChange={change('search')}
        />
        <input
          className="field"
          placeholder="Location"
          value={form.location}
          onChange={change('location')}
        />
        <input
          className="field"
          type="number"
          min="0"
          placeholder="Min ৳/hour"
          value={form.minPrice}
          onChange={change('minPrice')}
        />
        <input
          className="field"
          type="number"
          min="0"
          placeholder="Max ৳/hour"
          value={form.maxPrice}
          onChange={change('maxPrice')}
        />
        <select className="field" value={form.sort} onChange={change('sort')}>
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
        <div className="row">
          <button className="btn">Search</button>
          <button type="button" className="btn outline" onClick={reset}>
            Reset
          </button>
        </div>
      </form>

      {loading ? (
        <p className="muted">Loading turfs…</p>
      ) : error ? (
        <p className="error-box">{error}</p>
      ) : result.items.length ? (
        <>
          <p className="muted">{result.total} turf(s) found</p>
          <div
            className="grid"
            style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}
          >
            {result.items.map((t) => (
              <Link className="card" href={`/turfs/${t._id}`} key={t._id}>
                <img
                  src={t.images?.[0] || FALLBACK_IMAGE}
                  alt={t.name}
                  style={{ width: '100%', height: 190, objectFit: 'cover' }}
                />
                <div style={{ padding: 18 }}>
                  <h3>{t.name}</h3>
                  <p className="muted">{t.location}</p>
                  <p>
                    <b>৳{t.pricePerHour}</b> / hour
                  </p>
                  {t.facilities?.slice(0, 3).map((f) => (
                    <span key={f} className="tag">
                      {f}
                    </span>
                  ))}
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
                ← Previous
              </button>
              <span>
                Page {page} of {result.pages}
              </span>
              <button
                className="btn outline"
                disabled={page >= result.pages}
                onClick={() => goToPage(page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="card stat">
          <p>No turfs match this search.</p>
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
    <Suspense fallback={<main className="container section">Loading turfs…</main>}>
      <TurfList />
    </Suspense>
  );
}
