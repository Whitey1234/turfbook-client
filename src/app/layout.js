import './globals.css';
import Link from 'next/link';
import AuthNav from '../components/AuthNav';
import { AuthProvider } from '../components/AuthProvider';
export const metadata = {
  title: 'TurfBook | Book your game',
  description: 'Find and book football turfs around you.',
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <header className="container nav">
            <Link href="/" style={{ fontWeight: 900, fontSize: 24, color: '#176b48' }}>
              TurfBook<span style={{ color: '#12251d' }}>.</span>
            </Link>
            <AuthNav />
          </header>
          {children}
          <footer className="container footer">
            © {new Date().getFullYear()} TurfBook · Book the pitch. Bring the game.
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
