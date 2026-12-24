'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../lib/api';
const credentialEvent = 'turfbook:google-credential';
export default function GoogleSignIn() {
  const target = useRef(null),
    router = useRouter(),
    [message, setMessage] = useState('');
  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setMessage('Google sign-in is not configured yet.');
      return;
    }
    let timer,
      active = true;
    const onCredential = async (event) => {
      try {
        const { data } = await api.post('/auth/google', { credential: event.detail }),
          next = new URLSearchParams(window.location.search).get('next');
        router.push(
          next ||
            `/dashboard/${data.user.role === 'Admin' ? 'admin' : data.user.role === 'Turf Owner' ? 'owner' : 'customer'}`
        );
      } catch (e) {
        setMessage(e.message);
      }
    };
    window.addEventListener(credentialEvent, onCredential);
    function init() {
      if (!active) return;
      if (!window.google?.accounts?.id || !target.current) {
        timer = setTimeout(init, 200);
        return;
      }
      if (!window.__turfbookGoogleInitialized) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) =>
            window.dispatchEvent(
              new CustomEvent(credentialEvent, { detail: response.credential })
            ),
        });
        window.__turfbookGoogleInitialized = true;
      }
      target.current.replaceChildren();
      window.google.accounts.id.renderButton(target.current, {
        theme: 'outline',
        size: 'large',
        width: 300,
      });
    }
    init();
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener(credentialEvent, onCredential);
    };
  }, [router]);
  return (
    <div style={{ marginTop: 18 }}>
      <div ref={target} />
      {message && <p className="muted">{message}</p>}
    </div>
  );
}
