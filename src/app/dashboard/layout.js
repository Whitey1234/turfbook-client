import RequireAuth from '../../components/RequireAuth';

// Any signed-in user. The page itself sends each role to its own dashboard.
export default function Layout({ children }) {
  return <RequireAuth>{children}</RequireAuth>;
}
