'use client';
import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

// The server has already handled the gateway callback before sending the browser here,
// so this page only explains the result. The booking list shows the verified status.
const messages = {
  success: ['Payment confirmed', 'The server verified your payment with SSLCommerz.'],
  failed: ['Payment was not completed', 'No money was confirmed. You can try again.'],
  cancelled: ['Checkout cancelled', 'Your booking is still waiting for payment.'],
};

function Result() {
  const params = useSearchParams();
  const state = params.get('state') || 'failed';
  const [title, text] = messages[state] || messages.failed;
  return (
    <main className="container auth-wrap">
      <div className="panel auth-card">
        <h1>{title}</h1>
        <p className="muted">{text}</p>
        {params.get('tran_id') && (
          <p className="muted">Transaction: {params.get('tran_id')}</p>
        )}
        <Link className="btn" href="/bookings">
          View my bookings
        </Link>
      </div>
    </main>
  );
}

export default function PaymentResult() {
  return (
    <Suspense fallback={<main className="container section">Loading…</main>}>
      <Result />
    </Suspense>
  );
}
