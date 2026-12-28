'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogOut, Menu, X, type LucideIcon } from 'lucide-react';
import { toast } from './Toast';
import { send, EP } from '@/lib/api';
export type Item = [string, string, LucideIcon];
export default function Shell({ items, name, label, children }: { items: Item[]; name?: string; label: string; children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  async function logout() {
    setBusy(true);
    try { await send(EP.logout, {}); toast('You have logged out.'); router.replace('/login'); }
    catch (x: any) { toast(`Could not log out. ${x.message}`, 'error'); setBusy(false); }
  }
  const out = (cls: string) => <button onClick={logout} disabled={busy} className={`flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50 ${cls}`}><LogOut className="h-4 w-4" />Log out</button>;
  return (<div className="flex h-dvh bg-canvas">
    {open && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-ink/30 lg:hidden" onClick={() => setOpen(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-white transition-[transform,visibility] lg:visible lg:static lg:translate-x-0 ${open ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}>
      <div className="flex h-16 shrink-0 items-center justify-between border-b px-4"><span className="flex items-center gap-2 font-black text-indigo"><img src="/mark.png" alt="" className="h-9" />{label}</span><button aria-label="Close menu" className="p-2 lg:hidden" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">{items.map(([href, t, I]) => { const on = path === href || (path === '/admin' && href === '/admin/overview'); return <Link key={href} href={href} aria-current={on ? 'page' : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${on ? 'bg-brand/10 text-brand' : 'text-mute hover:bg-neutral-100 hover:text-ink'}`}><I className="h-[18px] w-[18px]" />{t}</Link>; })}</nav>
      <div className="border-t p-3">{out('w-full')}</div>
    </aside>
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b bg-white px-3 sm:px-6"><button aria-label="Open menu" aria-expanded={open} className="rounded-lg border p-2 lg:hidden" onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button><p className="min-w-0 flex-1 truncate font-bold">{name || label}</p>{out('')}</header>
      <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-8"><div className="mx-auto max-w-5xl">{children}</div></main>
    </div>
  </div>);
}
