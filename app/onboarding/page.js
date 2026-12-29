'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '@/lib/api';
import MapPicker from '@/components/MapPicker';
import { Logo } from '@/components/ui';

const FLOW = {
  customer: [
    { t: 'What do you eat?', f: [{ k: 'diet', type: 'select', o: ['No restriction', 'Vegetarian', 'Vegan', 'Halal', 'Low sugar'] }, { k: 'allergies', p: 'Allergies or foods to avoid' }] },
    { t: 'How do you like it?', f: [{ k: 'meals', type: 'multi', l: 'Meals you plan for', o: ['Breakfast', 'Lunch', 'Dinner'] }, { k: 'spice', type: 'select', o: ['Mild', 'Medium', 'Hot'] }] },
    { t: 'Where do we deliver?', f: [{ k: 'address', p: 'Default delivery address' }] }],
  rider: [{ t: 'Your rider details', f: [{ k: 'phone', p: 'Phone number', req: 1 }, { k: 'vehicle', p: 'Bike, keke or car, and plate number', req: 1 }] }],
  vendor: [
    { t: 'Tell us about your kitchen', f: [{ k: 'phone', p: 'Phone number', req: 1 }, { k: 'location', p: 'Kitchen location', req: 1 }] },
    { t: 'When are you open?', f: [{ k: 'hours', p: 'Opening hours, e.g. Mon to Sat, 9am to 8pm', req: 1 }] }],
};

export default function Onboarding() {
  const router = useRouter();
  const [user, setUser] = useState(), [step, setStep] = useState(0), [d, setD] = useState({ diet: 'No restriction', spice: 'Medium', meals: [] }), [busy, setBusy] = useState(false), [error, setError] = useState('');
  useEffect(() => { api.get('/me').then((u) => (u.role === 'admin' || u.onboarded ? router.replace('/' + u.role) : setUser(u))).catch(() => router.replace('/login')); }, [router]);
  if (!user) return <p className="p-8">Loading…</p>;
  const steps = FLOW[user.role], cur = steps[step], last = step === steps.length - 1;
  const ready = cur.f.every((f) => !f.req || d[f.k]?.trim());
  const set = (k, v) => setD({ ...d, [k]: v });
  async function finish() {
    setBusy(true); setError('');
    try {
      if (user.role === 'customer') { await api.put('/me/preferences', { diet: d.diet, allergies: d.allergies || '', meals: d.meals, spice: d.spice }); await api.patch('/me', { onboarded: true, address: d.address || '', geo: d.geo }); }
      else if (user.role === 'rider') await api.patch('/me', { onboarded: true, phone: d.phone, vehicle: d.vehicle });
      else await api.patch('/me', { onboarded: true, phone: d.phone, location: d.location, hours: d.hours });
      router.push('/' + user.role);
    } catch (x) { setError(x.message); setBusy(false); }
  }
  return (
    <main className="dark-surface min-h-screen px-4 py-10"><div className="mx-auto max-w-lg">
      <Logo className="mx-auto mb-6 h-14" /><p className="mb-2 text-sm text-white/70">Step {step + 1} of {steps.length}</p>
      <div className="mb-6 flex gap-2" aria-label={`Step ${step + 1} of ${steps.length}`}>{steps.map((_, i) => <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-zest' : 'bg-white/20'}`} />)}</div>
      <AnimatePresence mode="wait"><motion.section key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="space-y-4 rounded-3xl bg-white p-7 shadow-2xl">
        <h1 className="text-2xl">{cur.t}</h1>
        {cur.f.map((f) => f.type === 'select' ? <label key={f.k} className="block text-sm capitalize">{f.k === 'diet' ? 'Diet' : 'Pepper level'}<select className="field" value={d[f.k]} onChange={(e) => set(f.k, e.target.value)}>{f.o.map((o) => <option key={o}>{o}</option>)}</select></label>
          : f.type === 'multi' ? <fieldset key={f.k}><legend className="mb-2 text-sm">{f.l}</legend><div className="flex flex-wrap gap-2">{f.o.map((o) => { const on = d.meals.includes(o); return <button type="button" key={o} aria-pressed={on} onClick={() => set('meals', on ? d.meals.filter((x) => x !== o) : [...d.meals, o])} className={on ? 'btn' : 'ghost'}>{o}</button>; })}</div></fieldset>
          : <input key={f.k} className="field" placeholder={f.p} value={d[f.k] || ''} onChange={(e) => set(f.k, e.target.value)} />)}
        {user.role === 'customer' && last && <MapPicker value={d.geo} onChange={(g) => set('geo', g)} />}
        {user.role !== 'customer' && last && <p className="text-xs">An admin will review your account before you can start.</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex justify-between gap-2">{step ? <button className="ghost" onClick={() => setStep(step - 1)}>Back</button> : <span />}
          <button className="cta" disabled={!ready || busy} onClick={() => (last ? finish() : setStep(step + 1))}>{last ? (busy ? 'Saving…' : 'Finish') : 'Continue'}</button></div>
      </motion.section></AnimatePresence>
    </div></main>
  );
}
