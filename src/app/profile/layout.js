import RequireAuth from '../../components/RequireAuth';

// Any signed-in user can edit their own profile.
export default function Layout({ children }) {
  return <RequireAuth>{children}</RequireAuth>;
}
