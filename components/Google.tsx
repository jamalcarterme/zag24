'use client';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from './Toast';
import { api, send, EP } from '@/lib/api';
const G = () => <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.8-6.8C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 7.2-10.4 7.2-17.7z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-8-6.2C.9 16.500 0 20.100 0 24s.9 7.500 2.600 10.800l7.900-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.7-6c-2.200 1.5-4.900 2.300-8.200 2.300-6.300 0-11.6-4.200-13.500-9.900l-8 6.2C6.500 42.600 14.600 48 24 48z"/></svg>;
export default function Google({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter(); const box = useRef<HTMLDivElement>(null);
  const [id, setId] = useState(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''); const [loaded, setLoaded] = useState(false); const [err, setErr] = useState('');
  useEffect(() => { if (!id) api('/api/auth/config').then(c => c.googleClientId ? setId(c.googleClientId) : setErr('Google sign-in is not set up on the server.')).catch(e => setErr(e.message)); }, [id]);
  useEffect(() => {
    const g = (window as any).google?.accounts.id;
    if (!loaded || !id || !g || !box.current) return;
    g.initialize({ client_id: id, callback: ({ credential }: { credential: string }) => send(EP.google, { credential, mode }).then(r => { toast(mode === 'register' ? 'Signed up with Google.' : 'Logged in with Google.'); router.push(r.user?.role === 'admin' ? '/admin' : '/dashboard'); }).catch(e => { setErr(e.message); toast(e.message, 'error'); }) });
    g.renderButton(box.current, { theme: 'outline', size: 'large', shape: 'rectangular', text: mode === 'register' ? 'signup_with' : 'signin_with', logo_alignment: 'center', width: Math.min(box.current.offsetWidth, 400) });
  }, [loaded, id, router, mode]);
  return (<div className="w-full">
    {id && <Script src="https://accounts.google.com/gsi/client" onReady={() => setLoaded(true)} />}
    <div ref={box} style={{ colorScheme: 'light' }} className={loaded && id ? 'flex min-h-11 justify-center' : 'hidden'} />
    {!(loaded && id) && <button type="button" disabled className="flex h-11 w-full items-center justify-center gap-3 rounded border border-[#747775] bg-white text-sm font-medium text-[#1f1f1f]"><G />Continue with Google</button>}
    {err && <p role="alert" className="mt-2 text-center text-sm text-red-600">{err}</p>}
  </div>);
}
