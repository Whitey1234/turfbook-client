// One place that knows where each role lives and what it can open.

export function dashboardPath(role) {
  if (role === 'Admin') return '/dashboard/admin';
  if (role === 'Turf Owner') return '/dashboard/owner';
  return '/dashboard/customer';
}

export const menuByRole = {
  Customer: [
    { href: '/dashboard/customer', label: 'Dashboard' },
    { href: '/turfs', label: 'Find a turf' },
    { href: '/bookings', label: 'My bookings' },
  ],
  'Turf Owner': [
    { href: '/dashboard/owner', label: 'Dashboard' },
    { href: '/owner/turfs', label: 'My turfs' },
    { href: '/owner/bookings', label: 'Booking requests' },
  ],
  Admin: [
    { href: '/dashboard/admin', label: 'Dashboard' },
    { href: '/admin/users', label: 'Users' },
    { href: '/admin/turfs', label: 'Turfs' },
    { href: '/admin/bookings', label: 'Bookings' },
    { href: '/admin/payments', label: 'Payments' },
  ],
};

// Only allow redirects to our own pages ("/bookings"), never "//evil.com" or "https://…".
export function safeNext(next) {
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//')
    ? next
    : null;
}
