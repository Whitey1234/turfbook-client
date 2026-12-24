'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../../lib/api';
export default function NewTurf() {
  const router = useRouter(),
    [form, setForm] = useState({
      name: '',
      description: '',
      location: '',
      address: '',
      images: '',
      facilities: '',
      pricePerHour: '',
      openingTime: '08:00',
      closingTime: '23:00',
      availableDays: '0,1,2,3,4,5,6',
    }),
    [error, setError] = useState('');
  function change(k, v) {
    setForm({ ...form, [k]: v });
  }
  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/turfs', {
        ...form,
        pricePerHour: Number(form.pricePerHour),
        images: form.images
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        facilities: form.facilities
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        availableDays: form.availableDays.split(',').map(Number),
      });
      router.push('/dashboard/owner');
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <main className="container section" style={{ maxWidth: 760 }}>
      <h1>Add your turf</h1>
      <p className="muted">Share accurate details so players can plan a booking.</p>
      <form className="card stat grid" onSubmit={submit}>
        {[
          ['name', 'Turf name'],
          ['description', 'Description'],
          ['location', 'City / area'],
          ['address', 'Street address'],
          ['images', 'Image URLs (one per line)'],
          ['facilities', 'Facilities (comma separated)'],
          ['pricePerHour', 'Price per hour (BDT)'],
          ['openingTime', 'Opening time'],
          ['closingTime', 'Closing time'],
          ['availableDays', 'Open weekdays (0 Sunday … 6 Saturday)'],
        ].map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              className="field"
              required={[
                'name',
                'description',
                'location',
                'address',
                'pricePerHour',
              ].includes(key)}
              type={key === 'pricePerHour' ? 'number' : 'text'}
              value={form[key]}
              onChange={(e) => change(key, e.target.value)}
            />
          </label>
        ))}
        {error && <p className="message">{error}</p>}
        <button className="btn">Create turf</button>
      </form>
    </main>
  );
}
