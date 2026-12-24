'use client';
import { useEffect, useRef, useState } from 'react';
import api from '../lib/api';
import useFinishLogin from './useFinishLogin';

// Renders Google's "Sign in with Google" button.
// Google gives us an ID token (credential); we send it to our server,
// the server verifies it with Google and issues our own JWT cookie.
const credentialEvent = 'turfbook:google-credential';

export default function GoogleSignIn() {
  const target = useRef(null);
  const finishLogin = useFinishLogin();
  const [message, setMessage] = useState('');

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setMessage('Google sign-in is not configured yet.');
      return;
    }
    let timer;
    let active = true;

    const onCredential = async (event) => {
      try {
        const { data } = await api.post('/auth/google', { credential: event.detail });
        await finishLogin(data.user);
      } catch (e) {
        setMessage(e.message);
      }
    };
    window.addEventListener(credentialEvent, onCredential);

    // The Google script loads asynchronously, so wait until it is ready.
    function init() {
      if (!active) return;
      if (!window.google?.accounts?.id || !target.current) {
        timer = setTimeout(init, 200);
        return;
      }
      // initialize() must run only once per page load, even if this component remounts.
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
    // finishLogin is recreated each render; the listener only needs to be set up once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ marginTop: 18 }}>
      <div ref={target} />
      {message && <p className="muted">{message}</p>}
    </div>
  );
}
