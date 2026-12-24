'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
export default function Result() {
  const [state, setState] = useState('');
  useEffect(
    () => setState(new URLSearchParams(window.location.search).get('state') || ''),
    []
  );
  return (
    <main className="container section" style={{ textAlign: 'center' }}>
      <h1>
        {state === 'success'
          ? 'Payment submitted'
          : state === 'cancelled'
            ? 'Checkout cancelled'
            : 'Payment was not completed'}
      </h1>
      <p className="muted">
        The server verifies gateway notifications before marking a booking paid. Check
        bookings to see verified status.
      </p>
      <Link className="btn" href="/bookings">
        View bookings
      </Link>
    </main>
  );
}
