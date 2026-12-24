'use client';
import { useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../../lib/api';
import { registerSchema } from '../../lib/schemas';
import Field from '../../components/Field';
import GoogleSignIn from '../../components/GoogleSignIn';
import useFinishLogin from '../../components/useFinishLogin';

export default function Register() {
  const finishLogin = useFinishLogin();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values) {
    setServerError('');
    try {
      const { data } = await api.post('/auth/register', values);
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
          <h1>Create your account</h1>
          <p className="muted">
            Book turfs and keep every game and payment in one place.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="grid" noValidate>
            <Field
              label="Full name"
              registration={register('name')}
              error={errors.name}
            />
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
              {isSubmitting ? 'Creating…' : 'Create account'}
            </button>
            {serverError && <p className="error-box">{serverError}</p>}
          </form>
          <div className="divider">or</div>
          <GoogleSignIn />
          <p className="muted small" style={{ marginTop: 18 }}>
            Already registered? <Link href="/login">Sign in</Link>
          </p>
        </div>
      </main>
    </>
  );
}
