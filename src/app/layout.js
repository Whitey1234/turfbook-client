import './globals.css';
import Link from 'next/link';
import { Archivo } from 'next/font/google';
import AuthNav from '../components/AuthNav';
import { AuthProvider } from '../components/AuthProvider';

// One variable font family. Headings use a condensed width (like a scoreboard),
// body text uses the normal width.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});

export const metadata = {
  title: 'TurfBook | Book your game',
  description: 'Find a football turf in Dhaka, pick a free hour and pay online.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <AuthProvider>
          <header className="site-header">
            <div className="container nav">
              <Link href="/" className="brand" aria-label="TurfBook home">
                <span className="brand-mark" aria-hidden="true" />
                TurfBook
              </Link>
              <AuthNav />
            </div>
          </header>
          {children}
          <footer className="container footer row between">
            <span>© {new Date().getFullYear()} TurfBook</span>
            <span className="row" style={{ gap: 18 }}>
              <Link href="/turfs">Find a turf</Link>
              <Link href="/about">About</Link>
              <Link href="/contact">Contact</Link>
            </span>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
