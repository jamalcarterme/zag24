'use client';
import { useEffect, useState } from 'react';
import Loader from './Loader';

// Full screen loader, shown while a button or form is waiting for the server.
export default function Busy() {
  const [text, setText] = useState(''); const [show, setShow] = useState(false);
  useEffect(() => {
    const h = (e: any) => setText(e.detail);
    addEventListener('busy', h); return () => removeEventListener('busy', h);
  }, []);
  // Stays up briefly, so quick requests are visible and back-to-back steps don't flicker.
  useEffect(() => { if (text) { setShow(true); return; } const t = setTimeout(() => setShow(false), 400); return () => clearTimeout(t); }, [text]);
  if (!show) return null;
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/85 px-6 backdrop-blur-sm"><Loader text={text || 'Done'} /></div>;
}
