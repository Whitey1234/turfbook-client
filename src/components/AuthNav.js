'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';
import { menuByRole } from '../lib/roles';

const publicLinks = [
  { href: '/turfs', label: 'Find a turf' },
  { href: '/about', label: 'About' },
];

// Navbar: visitors see public links, signed-in users see the menu of their own role.
export default function AuthNav() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const links = user ? menuByRole[user.role] || publicLinks : publicLinks;

  async function handleLogout() {
    setBusy(true);
    await logout();
    setBusy(false);
    router.push('/login');
  }

  return (
    <nav className={`navlinks ${open ? 'open' : ''}`}>
      <button
        type="button"
        className="btn outline menu-toggle"
        aria-label="Toggle menu"
        onClick={() => setOpen(!open)}
      >
        ☰
      </button>
      <div className="navitems" onClick={() => setOpen(false)}>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={pathname === link.href ? 'active' : ''}
          >
            {link.label}
          </Link>
        ))}
        {loading ? null : user ? (
          <>
            <Link href="/profile" className="nav-user" title="Edit profile">
              {user.name} <span className="tag">{user.role}</span>
            </Link>
            <button
              type="button"
              className="btn outline"
              disabled={busy}
              onClick={handleLogout}
            >
              {busy ? 'Signing out…' : 'Logout'}
            </button>
          </>
        ) : (
          <Link
            href={
              ['/login', '/register'].includes(pathname)
                ? '/login'
                : `/login?next=${encodeURIComponent(pathname || '/')}`
            }
            className="btn"
          >
            Sign in
          </Link>
        )}
      </div>
    </nav>
  );
}
