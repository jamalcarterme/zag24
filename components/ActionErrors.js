'use client';
import { useEffect, useState } from 'react';

// Shows why any button action failed, so no tap appears to do nothing.
export default function ActionErrors() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    const show = (e) => { setMessage(e.reason?.message || 'Something went wrong. Try again.'); };
    window.addEventListener('unhandledrejection', show);
    return () => window.removeEventListener('unhandledrejection', show);
  }, []);
  return message ? <div role="alert" className="fixed inset-x-4 top-4 z-50 flex justify-between gap-3 rounded-xl bg-red-700 p-4 text-sm text-white shadow-lg">{message}<button onClick={() => setMessage('')} className="font-semibold underline">Close</button></div> : null;
}
