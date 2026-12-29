'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { Logo } from './ui';
import Backdrop from './Backdrop';
import { SITE } from '@/lib/site';

const LINKS = [['/#how', 'How it works'], ['/#plans', 'Meal plans'], ['/pricing', 'Pricing'], ['/#kitchens', 'For kitchens'], ['/#faq', 'Questions']];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-plum-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/"><Logo dark className="h-11" /></Link>
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">{LINKS.map(([h, l]) => <Link key={h} href={h} className="text-sm text-white/70 transition hover:text-white">{l}</Link>)}</nav>
        <div className="hidden items-center gap-2 md:flex"><Link href="/login" className="px-3 py-2 text-sm text-white/70 hover:text-white">Log in</Link><Link href="/register" className="cta !py-2">Get started</Link></div>
        <button className="rounded-lg p-2 text-white md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && <nav aria-label="Mobile" className="space-y-1 border-t border-white/10 px-4 pb-5 pt-2 md:hidden">{LINKS.map(([h, l]) => <Link key={h} href={h} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-2.5 text-white/80">{l}</Link>)}
        <div className="flex gap-2 pt-2"><Link href="/login" className="ghost-dark flex-1">Log in</Link><Link href="/register" className="cta flex-1">Get started</Link></div></nav>}
    </header>
  );
}

export function SiteFooter() {
  const col = (t, items) => <div><p className="mb-3 text-sm font-semibold text-white">{t}</p><ul className="space-y-2 text-sm">{items.map(([h, l]) => <li key={h}><Link href={h} className="hover:text-white">{l}</Link></li>)}</ul></div>;
  return (
    <footer className="dark-surface text-white/60"><div className="relative overflow-hidden border-b border-white/10"><Backdrop /><p className="relative mx-auto max-w-6xl px-5 py-14 font-brand text-2xl font-semibold text-white md:text-4xl">Food, planned better.</p></div><div className="mx-auto max-w-6xl px-5 py-14">
      <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]"><div><Logo dark className="h-12" /><p className="mt-4 max-w-xs text-sm">Plan your meals, manage your food budget and order from approved kitchens.</p></div>
        {col('Product', [['/pricing', 'Pricing'], ['/#how', 'How it works'], ['/#plans', 'Meal plans']])}
        {col('Get started', [['/login', 'Log in'], ['/register', 'Sign up'], ['/register?role=vendor', 'Open a kitchen'], ['/register?role=rider', 'Ride with us']])}
        {col('Legal', [['/privacy', 'Privacy Policy'], ['/terms', 'Terms and Conditions']])}</div>
      <p className="mt-12 border-t border-white/10 pt-6 text-xs">© {SITE.year} {SITE.company}. All rights reserved.</p></div></footer>
  );
}
