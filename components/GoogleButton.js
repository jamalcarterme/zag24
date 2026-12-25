'use client';
import { useEffect, useRef } from 'react';
import { api, isMock } from '@/lib/api';
const ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

// Google Identity Services -> ID token -> POST /auth/google {credential, role}
export default function GoogleButton({ role, text = 'continue_with', onDone, onError }) {
  const box = useRef(null), roleRef = useRef(role);
  roleRef.current = role;
  const finish = async (credential) => { try { onDone(await api.post('/auth/google', { credential, role: roleRef.current })); } catch (x) { onError(x.message); } };
  useEffect(() => {
    if (!ID) return;
    const init = () => { window.google.accounts.id.initialize({ client_id: ID, callback: (r) => finish(r.credential) }); window.google.accounts.id.renderButton(box.current, { theme: 'outline', size: 'large', text, width: 340 }); };
    if (window.google?.accounts) return init();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init; document.head.appendChild(s);
  }, []); // eslint-disable-line
  if (ID) return <div ref={box} className="flex min-h-[44px] justify-center" />;
  return (
    <div><button type="button" disabled={!isMock} onClick={() => finish('demo')} className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-black/10 bg-white text-sm font-medium transition hover:bg-neutral-50 disabled:opacity-50">
      <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" /><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" /></svg>
      Continue with Google</button>{!isMock && <p className="mt-1 text-center text-xs text-neutral-500">Set NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable Google sign-in.</p>}</div>
  );
}
