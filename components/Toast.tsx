'use client';
import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
type T = { id: number; text: string; type: 'success' | 'error' };
export function toast(text: string, type: T['type'] = 'success') { window.dispatchEvent(new CustomEvent('toast', { detail: { id: Date.now() + Math.random(), text, type } })); }
export default function Toaster() {
  const [list, set] = useState<T[]>([]);
  const drop = (id: number) => set(l => l.filter(t => t.id !== id));
  useEffect(() => {
    const h = (e: Event) => { const t = (e as CustomEvent<T>).detail; set(l => [...l.slice(-2), t]); setTimeout(() => drop(t.id), t.type === 'error' ? 7000 : 4000); };
    addEventListener('toast', h); return () => removeEventListener('toast', h);
  }, []);
  return <div aria-live="polite" className="pointer-events-none fixed inset-x-3 top-3 z-50 flex flex-col items-end gap-2">{list.map(t => <div key={t.id} role={t.type === 'error' ? 'alert' : 'status'} className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border border-l-4 bg-white p-4 text-sm font-semibold text-ink shadow-lg ${t.type === 'error' ? 'border-l-red-600' : 'border-l-green-600'}`}>{t.type === 'error' ? <AlertCircle className="h-5 w-5 shrink-0 text-red-600" /> : <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />}<span className="flex-1">{t.text}</span><button aria-label="Dismiss" onClick={() => drop(t.id)}><X className="h-4 w-4" /></button></div>)}</div>;
}
