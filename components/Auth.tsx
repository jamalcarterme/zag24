'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import Google from './Google';
import Preview from './Preview';
import { Reveal } from './Motion';
import { toast } from './Toast';
import { api, EP } from '@/lib/api';
const input = 'w-full rounded-xl border border-indigo/15 bg-white py-3.5 pl-11 pr-11 text-indigo outline-none focus:border-brand focus:ring-4 focus:ring-brand/15';
function Field({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <label className="block text-sm font-bold">{label}<span className="relative mt-1.5 block font-normal"><span className="absolute left-4 top-4 text-indigo/40">{icon}</span>{children}</span></label>;
}
export default function Auth({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter(); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [show, setShow] = useState(false);
  const reg = mode === 'register';
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const r = await api(EP[mode], { method: 'POST', body: JSON.stringify(Object.fromEntries(Array.from(new FormData(e.currentTarget).entries()))) });
      toast(reg ? 'Account created. Welcome to UNIFY MLP.' : 'Logged in successfully.');
      router.push(r.user?.role === 'admin' ? '/admin' : '/dashboard');
    } catch (x: any) { setErr(x.message); toast(x.message, 'error'); } finally { setBusy(false); }
  }
  return (
    <main className="grid min-h-screen bg-white text-indigo lg:grid-cols-2">
      <aside className="hidden flex-col justify-between border-r bg-canvas p-12 lg:flex">
        <Link href="/" className="flex items-center gap-2 text-xl font-black"><img src="/mark.png" alt="" className="h-12 rounded-xl bg-white p-1" />UNIFY MLP</Link>
        <div><h2 className="mb-8 max-w-md text-4xl font-black">Your notes, ready to play.</h2><Preview /></div>
        <p className="text-mute">Where Learning Meets Music.</p>
      </aside>
      <div className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm"><Reveal>
          <Link href="/" className="mb-6 block"><img src="/logo.png" alt="UNIFY MLP home" className="mx-auto w-52" /></Link>
          <h1 className="text-center text-3xl font-black">{reg ? 'Create your account' : 'Welcome back'}</h1>
          <p className="mb-6 mt-1 text-center text-indigo/60">{reg ? 'Your first song is free.' : 'Log in to keep learning.'}</p>
          <Google mode={mode} />
          <div className="my-5 flex items-center gap-3 text-sm text-indigo/50"><hr className="flex-1" />or<hr className="flex-1" /></div>
          <form onSubmit={submit} className="space-y-4">
            {reg && <Field label="Full name" icon={<User size={18} />}><input className={input} name="name" autoComplete="name" required /></Field>}
            <Field label="Email address" icon={<Mail size={18} />}><input className={input} name="email" type="email" autoComplete="email" required /></Field>
            <Field label="Password" icon={<Lock size={18} />}><input className={input} name="password" type={show ? 'text' : 'password'} minLength={8} autoComplete={reg ? 'new-password' : 'current-password'} required />
              <button type="button" className="absolute right-4 top-4 text-indigo/50" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></Field>
            {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
            <button className="w-full rounded-xl bg-brand py-3.5 font-bold text-white transition hover:bg-indigo disabled:opacity-60" disabled={busy}>{busy ? 'Please wait' : reg ? 'Sign up' : 'Log in'}</button>
          </form>
          {reg && <p className="mt-3 text-center text-xs text-indigo/60">By signing up you agree to the <Link href="/terms" className="underline">terms</Link> and <Link href="/privacy" className="underline">privacy policy</Link>.</p>}
          <p className="mt-5 text-center">{reg ? 'Have an account? ' : 'New here? '}<Link className="font-bold text-brand underline" href={reg ? '/login' : '/register'}>{reg ? 'Log in' : 'Sign up'}</Link></p>
        </Reveal></div>
      </div>
    </main>
  );
}
