import Link from 'next/link';

// Home page. The search is a plain GET form, so it works even before JavaScript loads:
// it opens /turfs?search=…&location=…, which the listing page reads from the URL.
export default function Home() {
  return (
    <main className="container section">
      <section className="pitch">
        <div className="pitch-copy">
          <h1>Book the pitch, not the phone call.</h1>
          <p>
            See which hours are free at turfs across Dhaka, pick your slot and pay online.
            The owner confirms, you bring the team.
          </p>
          <form action="/turfs" method="get" className="pitch-search" role="search">
            <input
              className="field"
              name="search"
              placeholder="Turf name"
              aria-label="Turf name"
            />
            <input
              className="field"
              name="location"
              placeholder="Area, e.g. Mirpur"
              aria-label="Area"
            />
            <button className="btn light">Find a turf</button>
          </form>
        </div>
      </section>

      <section className="section">
        <h2>How booking works</h2>
        <ol className="steps" style={{ padding: 0, margin: '18px 0 0' }}>
          <li>
            <h3>Pick a turf and a free hour</h3>
            <p className="muted">
              Booked hours are greyed out on every turf, so there is no calling around to
              ask.
            </p>
          </li>
          <li>
            <h3>Pay with SSLCommerz</h3>
            <p className="muted">
              Card or mobile banking. Your hour is held for 15 minutes while you pay.
            </p>
          </li>
          <li>
            <h3>The owner confirms</h3>
            <p className="muted">
              Follow the status in My bookings: Paid first, then Approved by the turf
              owner.
            </p>
          </li>
        </ol>
      </section>

      <section className="owner-strip">
        <div>
          <h2>Own a turf? Fill your evenings.</h2>
          <p>
            Set your opening hours and hourly price once. Players book and pay online, and
            you approve each booking from your dashboard.
          </p>
          <Link className="btn light" href="/register">
            Create an account
          </Link>
        </div>
        <ul>
          <li>Add photos, facilities and hours</li>
          <li>Approve or reject paid bookings</li>
          <li>See bookings and revenue at a glance</li>
        </ul>
      </section>
    </main>
  );
}
