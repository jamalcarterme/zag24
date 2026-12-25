'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Activity, Bell, BookOpen, CalendarDays, ChefHat, LayoutDashboard, LogOut, Menu, Repeat, ShoppingBag, SlidersHorizontal, Store, Users, Utensils, Wallet, X, Percent, ClipboardList, User } from 'lucide-react';
import { api, isMock } from '@/lib/api';

export const cn = (...c) => c.filter(Boolean).join(' ');
export const naira = (n) => '₦' + Number(n || 0).toLocaleString('en-NG');
const initials = (s = '') => s.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join('');
export function Logo({ className = 'h-12', dark }) {
  const main = dark ? '#FBFAF7' : '#0D0F14', gold = '#C9A24B';
  return (
    <svg viewBox="0 0 170 56" role="img" aria-label="Zag24" className={`block w-auto ${className}`}>
      <g fill="none" stroke={main} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="28" cy="28" r="22" strokeWidth="1.6" />
        <ellipse cx="28" cy="28" rx="26" ry="9" strokeWidth="1.2" opacity=".65" transform="rotate(-25 28 28)" />
        <path d="M19 19H37M19 37H37" strokeWidth="4" /><path d="M37 19L19 37" strokeWidth="4" stroke={gold} />
      </g>
      <circle cx="4.6" cy="35.5" r="2.6" fill={gold} />
      <text x="68" y="38" fill={main} style={{ fontFamily: 'var(--inter), Inter, sans-serif', fontWeight: 600, fontSize: 30, letterSpacing: '-0.8px' }}>Zag<tspan fill={gold}>24</tspan></text>
    </svg>
  );
}

const TONES = { green: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-800', red: 'bg-red-50 text-red-700', blue: 'bg-sky-50 text-sky-700', gray: 'bg-neutral-100 text-neutral-600' };
const TONE = { active: 'green', approved: 'green', verified: 'green', delivered: 'green', confirmed: 'blue', out_for_delivery: 'blue', preparing: 'amber', pending: 'amber', pending_payment: 'amber', rejected: 'red', suspended: 'red' };
export const Badge = ({ s }) => <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ring-black/[0.04]', TONES[TONE[s] || 'gray'])}><span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />{s?.replaceAll('_', ' ')}</span>;
export const Empty = ({ children }) => <div className="rounded-2xl border border-dashed border-neutral-300 px-6 py-12 text-center text-sm text-neutral-500">{children}</div>;
export const MealArt = ({ m }) => m.image ? <img src={m.image} alt={m.name} className="h-36 w-full rounded-xl object-cover" /> : <div className="grid h-36 place-items-center rounded-xl bg-gradient-to-br from-plum-800 to-plum font-brand text-4xl text-zest-light">{m.name[0]}</div>;
export const Stat = ({ label, value, icon: Icon = Activity }) => (
  <div className="group relative overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
    <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-zag-grad opacity-[0.08] transition group-hover:opacity-[0.16]" />
    <div className="flex items-center justify-between"><p className="text-sm font-medium text-neutral-500">{label}</p><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zag-grad text-white shadow-glow"><Icon className="h-4 w-4" /></span></div>
    <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p></div>
);
export const Skeleton = () => <div className="space-y-4"><div className="skeleton h-8 w-48" /><div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-28" />)}</div></div>;

export function useData(path) {
  const [data, setData] = useState([]);
  const load = useCallback(() => api.get(path).then(setData).catch(() => {}), [path]);
  useEffect(() => { load(); }, [load]);
  return [data, load];
}
export function Notes() {
  const [list] = useData('/notifications');
  return list.length ? <div className="space-y-2">{list.map((n) => <p key={n.id} className="panel text-sm">{n.text}<span className="block text-xs opacity-60">{new Date(n.at).toLocaleString()}</span></p>)}</div> : <Empty>No notifications yet.</Empty>;
}

const ICONS = { Order: ShoppingBag, 'My orders': ClipboardList, Account: User, 'My kitchen': ChefHat, Earnings: Wallet, Overview: LayoutDashboard, Browse: Utensils, Kitchens: Store, 'Meal plan': CalendarDays, Orders: ShoppingBag, Subscriptions: Repeat, Notifications: Bell, Preferences: SlidersHorizontal, Menu: BookOpen, Menus: BookOpen, Discounts: Percent, Kitchen: ChefHat, Payments: Wallet, Vendors: Store, Customers: Users, Activity };
const AREA = { customer: 'Customer', vendor: 'Kitchen', admin: 'Admin' };

function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false); const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button aria-label="Profile menu" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-9 w-9 items-center justify-center rounded-full bg-zag-grad text-xs font-semibold text-white ring-2 ring-white/20">{initials(user.name || user.email)}</button>
      {open && <div role="menu" className="absolute right-0 top-11 z-[60] w-64 overflow-hidden rounded-2xl border border-black/10 bg-white text-plum-900 shadow-xl">
        <div className="border-b border-black/[0.06] px-4 py-3"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-neutral-500">{user.email}</p><p className="text-xs capitalize text-neutral-400">{user.role}</p></div>
        <button role="menuitem" onClick={onLogout} className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />Log out</button></div>}
    </div>
  );
}

export function Shell({ role, tabs, children }) {
  const router = useRouter();
  const [user, setUser] = useState(), [tab, setTab] = useState(tabs[0]), [error, setError] = useState(''), [open, setOpen] = useState(false);
  useEffect(() => {
    api.get('/me').then((u) => (u.role !== role ? router.replace('/' + u.role) : u.role !== 'admin' && !u.onboarded ? router.replace('/onboarding') : setUser(u))).catch(() => router.replace('/login'));
    const h = (e) => setError(e.reason?.message || '');
    window.addEventListener('unhandledrejection', h);
    return () => window.removeEventListener('unhandledrejection', h);
  }, [role, router]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);
  if (!user) return <div className="app-bg min-h-screen p-8"><Skeleton /></div>;
  const go = (t) => { setTab(t); setError(''); setOpen(false); };
  const out = () => api.post('/auth/logout').finally(() => router.replace('/login'));
  const side = (
    <div className="relative flex min-h-full flex-col overflow-hidden bg-plum-950 text-white/60 md:h-full">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-zest/25 blur-3xl" />
      <div className="relative px-4 pt-5"><div className="hidden md:block"><Logo dark className="h-12" /></div>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-zest/15 px-2.5 py-0.5 text-xs font-medium text-zest-light ring-1 ring-zest/30"><span className="h-1.5 w-1.5 rounded-full bg-zest-light" />{AREA[role]}</p></div>
      <nav aria-label="Dashboard" className="relative mt-2 flex-1 space-y-1 px-3 md:mt-6 md:overflow-y-auto">{tabs.map((t) => { const on = t === tab, Icon = ICONS[t] || LayoutDashboard; return (
        <button key={t} onClick={() => go(t)} aria-current={on ? 'page' : undefined} className={cn('group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition', on ? 'bg-white/[0.08] font-medium text-white' : 'hover:bg-white/[0.04] hover:text-white')}>
          {on && <span className="absolute -left-3 top-2 h-6 w-1 rounded-r-full bg-zag-grad" />}
          <span className={cn('flex h-7 w-7 items-center justify-center rounded-lg transition', on ? 'bg-zag-grad text-white shadow-glow' : 'bg-white/[0.05] group-hover:bg-white/10')}><Icon className="h-4 w-4" /></span>{t}</button>); })}</nav>
      <div className="relative m-3 rounded-2xl bg-white/[0.05] p-3 ring-1 ring-white/10">
        <div className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zag-grad text-xs font-semibold text-white">{initials(user.name || user.email)}</span>
          <div className="min-w-0"><p className="truncate text-sm font-medium text-white">{user.name}</p><p className="truncate text-xs capitalize text-white/40">{user.role}</p></div></div>
        <button onClick={out} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white/[0.06] px-2 py-1.5 text-sm hover:bg-white/10 hover:text-white"><LogOut className="h-4 w-4" />Log out</button></div>
    </div>
  );
  return (
    <div className="app-bg min-h-screen md:grid md:grid-cols-[256px_1fr]">
      <aside className="sticky top-0 hidden h-screen md:block">{side}</aside>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between bg-plum-950 px-4 md:hidden"><Logo dark className="h-9" />
        <div className="flex items-center gap-1"><ProfileMenu user={user} onLogout={out} /><button aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)} className="p-2 text-white">{open ? <X /> : <Menu />}</button></div></div>
      {open && <div className="fixed inset-0 z-50 flex flex-col bg-plum-950 md:hidden"><div className="flex h-14 shrink-0 items-center justify-between px-4"><Logo dark className="h-9" /><button aria-label="Close menu" onClick={() => setOpen(false)} className="p-2 text-white"><X /></button></div><div className="min-h-0 flex-1 overflow-y-auto">{side}</div></div>}
      <div className="min-w-0">
        <div className="glass sticky top-0 z-20 hidden h-14 items-center justify-between border-b border-black/[0.05] px-8 md:flex">
          <p className="text-sm text-neutral-500">Workspace <span className="mx-1.5 text-neutral-300">/</span> <span className="font-medium text-plum-900">{tab}</span>{isMock && <span className="ml-3 rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-800">Demo data</span>}</p>
          <div className="flex items-center gap-4"><p className="text-xs text-neutral-500">{new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })}</p><ProfileMenu user={user} onLogout={out} /></div></div>
        <main className="mx-auto max-w-[1180px] px-4 py-6 pb-24 sm:px-8 md:pb-8">
          <div className="mb-6"><h1 className="text-[26px]">{tab}</h1><p className="mt-1 text-sm text-neutral-500">Hi {user.name?.split(' ')[0]}, here is what is happening today.</p></div>
          {error && <p role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{children(tab, user, go)}</motion.div>
        </main>
      </div>
      <nav aria-label="Quick access" className="fixed inset-x-0 bottom-0 z-10 flex gap-1 overflow-x-auto border-t border-white/10 bg-plum-950/95 px-2 py-1.5 backdrop-blur md:hidden">{tabs.map((t) => { const Icon = ICONS[t] || LayoutDashboard; return <button key={t} onClick={() => go(t)} className={cn('flex min-w-[4.5rem] flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[11px]', t === tab ? 'text-zest-light' : 'text-white/60')}><Icon className="h-5 w-5" />{t}</button>; })}</nav>
    </div>
  );
}
