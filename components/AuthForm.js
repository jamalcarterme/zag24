'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import { SiteHeader, SiteFooter } from './Site';
import GoogleButton from './GoogleButton';
import { SITE } from '@/lib/site';

const Field = ({ label, children }) => <label className="block"><span className="mb-1.5 block text-sm font-medium">{label}</span>{children}</label>;

export default function AuthForm({ register }) {
  const router = useRouter();
  const [role, setRole] = useState('customer'), [show, setShow] = useState(false), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { if (new URLSearchParams(location.search).get('role') === 'vendor') setRole('vendor'); if (location.search.includes('role=rider')) setRole('rider'); }, []);
  const route = (u) => router.push(u.role !== 'admin' && !u.onboarded ? '/onboarding' : '/' + u.role);
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    const body = Object.fromEntries(new FormData(e.target));
    try { route(await api.post(register ? '/auth/register' : '/auth/login', register ? { ...body, role } : body)); } catch (x) { setError(x.message); setBusy(false); }
  }
  return (
    <>
      <SiteHeader />
      <div className="dark-surface px-4 py-14 sm:py-20">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl sm:p-9">
          <h1 className="text-2xl">{register ? 'Create your account' : 'Welcome back'}</h1>
          <p className="mt-1.5 text-sm text-neutral-500">{register ? 'Plan your meals in about a minute.' : 'Log in to your Zag24 dashboard.'}</p>
          <div className="mt-6 space-y-4">
            {register && <div role="radiogroup" aria-label="Account type" className="grid grid-cols-3 gap-2">{[['customer', 'I want to eat'], ['vendor', 'I cook and sell food'], ['rider', 'I deliver food']].map(([r, l]) =>
              <button type="button" key={r} role="radio" aria-checked={role === r} onClick={() => setRole(r)} className={`rounded-xl border-2 p-3 text-sm font-medium transition ${role === r ? 'border-zest bg-zest/5' : 'border-black/10'}`}>{l}</button>)}</div>}
            <GoogleButton role={role} text={register ? 'signup_with' : 'signin_with'} onDone={route} onError={setError} />
            <div className="flex items-center gap-3 text-xs text-neutral-400"><span className="h-px flex-1 bg-black/10" />or continue with email<span className="h-px flex-1 bg-black/10" /></div>
            <form onSubmit={submit} className="space-y-4">
              {register && <Field label={role === 'vendor' ? 'Kitchen name' : 'Full name'}><input className="field" name="name" required maxLength={80} autoComplete="name" /></Field>}
              <Field label="Email"><input className="field" name="email" type="email" required autoComplete="email" /></Field>
              <Field label="Password"><div className="relative"><input className="field pr-16" name="password" type={show ? 'text' : 'password'} required minLength={8} autoComplete={register ? 'new-password' : 'current-password'} />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-2.5 text-xs font-semibold text-plum underline">{show ? 'Hide' : 'Show'}</button></div></Field>
              {register && <label className="flex gap-2 text-xs text-neutral-600"><input type="checkbox" required className="mt-0.5 accent-[#2F5BEA]" /><span>I agree to the <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.</span></label>}
              {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <button className="cta w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{register ? 'Create account' : 'Log in'}</button>
            </form>
          </div>
          <p className="mt-6 text-center text-sm text-neutral-500">{register ? 'Already have an account? ' : 'New to Zag24? '}<Link className="font-medium text-plum hover:underline" href={register ? '/login' : '/register'}>{register ? 'Log in' : 'Create an account'}</Link></p>
          {SITE.contactEmail && <p className="mt-4 border-t border-black/5 pt-4 text-center text-xs text-neutral-400">Having trouble? Email {SITE.contactEmail}</p>}
        </motion.div>
      </div>
      <SiteFooter />
    </>
  );
}
