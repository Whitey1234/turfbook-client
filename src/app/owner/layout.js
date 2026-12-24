import RequireAuth from '../../components/RequireAuth';

// Every page under /owner is for turf owners (and Admin).
export default function Layout({ children }) {
  return <RequireAuth roles={['Turf Owner', 'Admin']}>{children}</RequireAuth>;
}
