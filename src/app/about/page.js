export default function About() {
  return (
    <main className="container section" style={{ maxWidth: 760 }}>
      <h1>Getting the game on should be easy</h1>
      <p className="muted" style={{ fontSize: '1.125rem' }}>
        TurfBook lists football turfs in Dhaka with their real free hours. Players book
        and pay online, owners approve bookings from one dashboard, and the server makes
        sure two teams are never given the same hour.
      </p>
      <h2 style={{ marginTop: 32 }}>Who it is for</h2>
      <div className="list">
        <div>
          <h3>Players</h3>
          <p className="muted" style={{ margin: 0 }}>
            Find a turf, pick an hour, pay, and track every booking and payment.
          </p>
        </div>
        <div>
          <h3>Turf owners</h3>
          <p className="muted" style={{ margin: 0 }}>
            List turfs with hours and prices, then approve, reject or complete bookings.
          </p>
        </div>
        <div>
          <h3>Admins</h3>
          <p className="muted" style={{ margin: 0 }}>
            Manage users and roles, block accounts, and review every booking and payment.
          </p>
        </div>
      </div>
    </main>
  );
}
