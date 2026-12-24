import RequireAuth from '../../components/RequireAuth';

// Customers see their own bookings here (owners use /owner/bookings, admin /admin/bookings).
export default function Layout({ children }) {
  return <RequireAuth roles={['Customer']}>{children}</RequireAuth>;
}
