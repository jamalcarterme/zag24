'use client';
import Link from 'next/link';
import { Activity, Building2, CreditCard, FileText, LayoutDashboard, ListChecks, Music, Receipt, Settings, Users, Wallet } from 'lucide-react';
import Player from '@/components/Player';
import Shell, { type Item } from '@/components/Shell';
import { useState } from 'react';
import { useGet, State, Table } from '@/components/Data';
import { send, EP } from '@/lib/api';
const NAV: Item[] = [['/admin/overview', 'Overview', LayoutDashboard], ['/admin/users', 'Users', Users], ['/admin/universities', 'Universities', Building2], ['/admin/subscriptions', 'Subscriptions', CreditCard], ['/admin/songs', 'Songs', Music], ['/admin/materials', 'Materials', FileText], ['/admin/quizzes', 'Quizzes', ListChecks], ['/admin/transactions', 'Transactions', Receipt], ['/admin/revenue', 'Revenue', Wallet], ['/admin/online', 'Online', Activity], ['/admin/settings', 'Settings', Settings]];
function Panel({ tab }: { tab: string }) {
  const { data, error } = useGet(`${EP.admin}/${tab}`); const [msg, setMsg] = useState('');
  if (!data) return <State data={data} error={error} />;
  if (tab === 'settings') return <form className="max-w-md space-y-3" onSubmit={e => { e.preventDefault(); send(`${EP.admin}/settings`, Object.fromEntries(Array.from(new FormData(e.currentTarget).entries())), 'PATCH').then(() => setMsg('Saved')).catch(x => setMsg(x.message)); }}>{Object.entries(data.settings ?? {}).map(([k, v]) => <label key={k} className="block capitalize">{k}<input name={k} defaultValue={String(v)} className="field" /></label>)}<button className="btn">Save changes</button><p role="status">{msg}</p></form>;
  return (<div className="space-y-4">{data.totals && <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Object.entries(data.totals).map(([k, v]) => <div key={k} className="card"><p className="capitalize text-mute">{k}</p><b className="text-3xl">{String(v)}</b></div>)}</div>}<Table rows={data.items ?? []} onPlay /></div>);
}
export default function Admin({ params }: { params: { tab?: string[] } }) {
  const tab = params.tab?.[0] ?? 'overview'; const me = useGet(EP.me);
  if (me.error || (me.data && me.data.user?.role !== 'admin')) return <div className="p-8"><p className="mb-4">This area is for administrators only.</p><Link href="/login" className="btn">Go to login</Link></div>;
  if (!me.data) return <p className="p-8 text-mute">Loading your account</p>;
  return (<Shell items={NAV} name={me.data.user?.name} label="UNIFY admin"><h1 className="mb-6 text-2xl font-extrabold capitalize">{tab}</h1><Player /><Panel key={tab} tab={tab} /></Shell>);
}
