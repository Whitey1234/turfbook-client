import Link from 'next/link';
import { ArrowRight, MapPin, ShieldCheck, Clock3 } from 'lucide-react';
export default function Home() {
  return (
    <main className="container">
      <section className="hero">
        <div style={{ maxWidth: 580, position: 'relative', zIndex: 1 }}>
          <span className="tag" style={{ background: '#d3f9aa' }}>
            Your next game starts here
          </span>
          <h1
            style={{
              fontSize: 'clamp(40px,7vw,72px)',
              lineHeight: 1.02,
              margin: '24px 0',
            }}
          >
            Find your pitch.
            <br />
            Bring your team.
          </h1>
          <p style={{ fontSize: 18, color: '#d1e0d4', lineHeight: 1.6 }}>
            Discover quality football turfs, check real availability, and book your next
            match in minutes.
          </p>
          <Link className="btn light" href="/turfs" style={{ marginTop: 20 }}>
            Explore turfs <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <section
        className="section grid"
        style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}
      >
        {[
          [MapPin, 'Local pitches', 'Find a turf that works for your team.'],
          [Clock3, 'Live availability', 'Choose a date and see the slots still open.'],
          [ShieldCheck, 'Secure booking', 'Your booking and payment status are tracked.'],
        ].map(([Icon, title, desc]) => (
          <article className="card stat" key={title}>
            <Icon color="#176b48" />
            <h3>{title}</h3>
            <p className="muted">{desc}</p>
          </article>
        ))}
      </section>
      <section className="section" style={{ textAlign: 'center' }}>
        <h2>Ready for kickoff?</h2>
        <p className="muted">Browse available pitches and plan your next game.</p>
        <Link href="/turfs" className="btn">
          Browse all turfs
        </Link>
      </section>
    </main>
  );
}
