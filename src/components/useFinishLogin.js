'use client';
import { useRouter } from 'next/navigation';
import api from '../lib/api';
import { useAuth } from './AuthProvider';
import { dashboardPath, safeNext } from '../lib/roles';

// After any kind of login (email, register or Google):
// 1. check that the browser really kept the login cookie (ask the server "who am I?"),
// 2. save the user in context,
// 3. go back to the page they wanted (?next=…) or to their own role's dashboard.
export default function useFinishLogin() {
  const router = useRouter();
  const { setUser } = useAuth();
  return async (user) => {
    try {
      await api.get('/auth/me');
    } catch {
      // Login worked, but the cookie was not stored or not sent back.
      // This happens when the browser blocks cookies from the API's domain.
      throw new Error(
        'You signed in, but your browser blocked the login cookie. Allow cookies for this site (or turn off "Block third-party cookies") and try again.'
      );
    }
    setUser(user);
    const next = safeNext(new URLSearchParams(window.location.search).get('next'));
    router.replace(next || dashboardPath(user.role));
  };
}
