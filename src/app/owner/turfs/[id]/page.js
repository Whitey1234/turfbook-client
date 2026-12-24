'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../../lib/api';
export default function EditTurf() {
  const { id } = useParams(),
    router = useRouter(),
    [t, setT] = useState(null),
    [error, setError] = useState('');
  useEffect(() => {
    api
      .get(`/turfs/${id}`)
      .then((r) =>
        setT({
          ...r.data.turf,
          images: (r.data.turf.images || []).join('\n'),
          facilities: (r.data.turf.facilities || []).join(','),
        })
      )
      .catch((e) => setError(e.message));
  }, [id]);
  async function save(e) {
    e.preventDefault();
    const body = {
      ...t,
      images: t.images
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      facilities: t.facilities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      pricePerHour: Number(t.pricePerHour),
    };
    delete body._id;
    delete body.ownerId;
    delete body.createdAt;
    delete body.updatedAt;
    try {
      await api.patch(`/turfs/${id}`, body);
      router.push('/owner/turfs');
    } catch (e) {
      setError(e.message);
    }
  }
  function change(k, v) {
    setT({ ...t, [k]: v });
  }
  return (
    <main className="container section" style={{ maxWidth: 720 }}>
      <h1>Edit turf</h1>
      {error && <p className="message">{error}</p>}
      {t ? (
        <form className="card stat grid" onSubmit={save}>
          {[
            ['name', 'Name'],
            ['description', 'Description'],
            ['location', 'Location'],
            ['address', 'Address'],
            ['images', 'Image URLs (one per line)'],
            ['facilities', 'Facilities (comma separated)'],
            ['pricePerHour', 'Price per hour'],
            ['openingTime', 'Opening time'],
            ['closingTime', 'Closing time'],
          ].map(([k, label]) => (
            <label key={k}>
              {label}
              <input
                className="field"
                value={t[k] ?? ''}
                onChange={(e) => change(k, e.target.value)}
              />
            </label>
          ))}
          <button className="btn">Save changes</button>
        </form>
      ) : !error ? (
        'Loading turf…'
      ) : null}
    </main>
  );
}
