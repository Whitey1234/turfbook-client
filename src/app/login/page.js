'use client';
import { useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../../lib/api';
import { loginSchema } from '../../lib/schemas';
import Field from '../../components/Field';
import GoogleSignIn from '../../components/GoogleSignIn';
import useFinishLogin from '../../components/useFinishLogin';

export default function Login() {
  const finishLogin = useFinishLogin();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values) {
    setServerError('');
    try {
      const { data } = await api.post('/auth/login', values);
      await finishLogin(data.user);
    } catch (e) {
      setServerError(e.message);
    }
  }

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
      <main className="container auth-wrap">
        <div className="panel auth-card">
          <h1>Sign in</h1>
          <p className="muted">Pick up where you left off with your bookings.</p>
          <form onSubmit={handleSubmit(onSubmit)} className="grid" noValidate>
            <Field
              label="Email"
              type="email"
              registration={register('email')}
              error={errors.email}
            />
            <Field
              label="Password"
              type="password"
              registration={register('password')}
              error={errors.password}
            />
            <button className="btn" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
            {serverError && <p className="error-box">{serverError}</p>}
          </form>
          <div className="divider">or</div>
          <GoogleSignIn />
          <p className="muted small" style={{ marginTop: 18 }}>
            New to TurfBook? <Link href="/register">Create an account</Link>
          </p>
        </div>
      </main>
    </>
  );
}
