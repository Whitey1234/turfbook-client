import RequireAuth from '../../components/RequireAuth';

// Every page under /admin is for Admin only.
export default function Layout({ children }) {
  return <RequireAuth roles={['Admin']}>{children}</RequireAuth>;
}
