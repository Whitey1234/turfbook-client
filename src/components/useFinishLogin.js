'use client';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';
import { dashboardPath, safeNext } from '../lib/roles';

// After any kind of login (email, register or Google):
// save the user in context, then go back to the page they wanted (?next=…)
// or, if there is none, to their own role's dashboard.
export default function useFinishLogin() {
  const router = useRouter();
  const { setUser } = useAuth();
  return (user) => {
    setUser(user);
    const next = safeNext(new URLSearchParams(window.location.search).get('next'));
    router.replace(next || dashboardPath(user.role));
  };
}
