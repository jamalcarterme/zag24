'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

// Paystack sends customers back to the home page with ?reference=...
export default function PaystackReturn() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('reference');
    if (!ref?.startsWith('zag24-')) return;
    setMessage('Confirming your payment…');
    api.get('/payments/verify/' + encodeURIComponent(ref))
      .then((p) => setMessage(p.status === 'verified' ? 'Payment successful.' : 'Payment not confirmed yet. Check My orders shortly.'))
      .catch((e) => setMessage(e.message));
  }, []);
  return message ? <div role="status" className="fixed inset-x-4 bottom-4 z-50 rounded-xl bg-white p-4 text-center text-sm text-black shadow-lg">{message} <a className="font-semibold underline" href="/customer">Go to my account</a></div> : null;
}
