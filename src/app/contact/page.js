import Link from 'next/link';

export default function Contact() {
  return (
    <main className="container section" style={{ maxWidth: 700 }}>
      <h1>Contact</h1>
      <p className="muted">
        For a booking, open My bookings: it shows the payment and approval status of each
        game. To list your turf, create an account and ask the admin to switch it to a
        Turf Owner account.
      </p>
      <div className="row">
        <Link className="btn" href="/bookings">
          Open my bookings
        </Link>
        <Link className="btn outline" href="/register">
          Create an account
        </Link>
      </div>
    </main>
  );
}
