'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { CONTRACT, CONTRACT_VERSION } from '@/lib/contract';
import { MenuManager, Discounts, DeliverySettings, DeliveryPlace } from '@/components/KitchenTools';
import { Shell, useData, naira, Badge, Empty, MealArt, Notes, Stat } from '@/components/ui';

const today = () => new Date().toLocaleDateString('en-CA');
const NEXT = { preparing: 'out_for_delivery', out_for_delivery: 'delivered' };

function Orders() {
  const [orders, reload] = useData('/orders');
  useEffect(() => { const t = setInterval(reload, 20000); return () => clearInterval(t); }, [reload]);
  if (!orders.length) return <Empty>No orders yet. Paid orders appear here.</Empty>;
  const rank = { confirmed: 0, preparing: 1, out_for_delivery: 2 };
  return <div className="grid3">{[...orders].sort((a, b) => (rank[a.status] ?? 3) - (rank[b.status] ?? 3)).map((o) => <article key={o.id} className="panel space-y-2 text-sm"><Badge s={o.status} /><h3>{o.items.map((i) => `${i.qty || 1} × ${i.name}`).join(', ')}</h3><p>{o.recipient?.name ? `For ${o.recipient.name}, ${o.recipient.phone}: ${o.recipient.address}` : `${o.customerName}, ${o.address}`}</p><p className="font-medium">Deliver {o.date} {o.time && `at ${o.time}`}</p>
    {o.riderName && <p>Rider: {o.riderName}, {o.riderPhone}</p>}{o.status === 'confirmed' ? <div className="flex gap-2"><button className="cta" onClick={() => api.patch('/orders/' + o.id, { status: 'preparing' }).then(reload)}>Accept</button><button className="ghost" onClick={() => api.patch('/orders/' + o.id, { status: 'rejected' }).then(reload)}>Reject</button></div> : !o.riderId && NEXT[o.status] && <button className="cta" onClick={() => api.patch('/orders/' + o.id, { status: NEXT[o.status] }).then(reload)}>Mark {NEXT[o.status].replaceAll('_', ' ')}</button>}</article>)}</div>;
}

function Kitchen({ user }) {
  const [saved, setSaved] = useState(false);
  const save = async (e) => { e.preventDefault(); const b = Object.fromEntries(new FormData(e.target)); await api.patch('/me', b); Object.assign(user, b); setSaved(true); };
  return <form onSubmit={save} className="panel max-w-lg space-y-3">{[['name', 'Kitchen name'], ['phone', 'Phone number'], ['location', 'Location'], ['hours', 'Opening hours']].map(([k, l]) => <label key={k} className="block text-sm">{l}<input name={k} className="field" defaultValue={user[k]} /></label>)}
    <button className="cta">Save kitchen</button>{saved && <p role="status">Kitchen saved.</p>}</form>;
}

function Earnings({ user }) {
  const [orders] = useData('/orders'), [meals] = useData('/meals');
  const done = orders.filter((o) => o.status === 'delivered');
  const stats = [['Open orders', orders.filter((o) => !['delivered', 'rejected'].includes(o.status)).length], ['Delivered', done.length], ['Earnings', naira(done.reduce((s, o) => s + o.total - (o.riderId ? o.deliveryFee || 0 : 0), 0))], ['Meals listed', meals.filter((m) => m.vendorId === user.id).length]];
  return <div className="grid3">{stats.map(([k, x]) => <Stat key={k} label={k} value={x} />)}</div>;
}

function Contract({ user, onDone }) {
  const signed = !!user.contractAcceptedAt;
  const [name, setName] = useState(''), [agree, setAgree] = useState(false), [busy, setBusy] = useState(false);
  const sign = async () => { setBusy(true); try { Object.assign(user, await api.post('/vendor/contract', { version: CONTRACT_VERSION, signedName: name.trim() })); onDone?.(); } finally { setBusy(false); } };
  return (
    <div className="panel max-w-3xl space-y-4"><h2 className="text-xl">Vendor Agreement with Zag24</h2>
      <p className="text-sm text-neutral-500">Version {CONTRACT_VERSION}. Please read it fully before you accept.</p>
      <div className="max-h-[28rem] space-y-4 overflow-y-auto rounded-xl bg-neutral-50 p-4 text-sm leading-6">{CONTRACT.map(([h, t], i) => <section key={h}><h3 className="font-semibold">{i + 1}. {h}</h3><p>{t}</p></section>)}</div>
      {signed ? <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Signed by {user.contractSignedName} on {new Date(user.contractAcceptedAt).toLocaleDateString()}.</p> : <>
        <label className="flex gap-2 text-sm"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 accent-[#2F5BEA]" />I have read and agree to this agreement, including that I am solely responsible for delivering orders on time.</label>
        <input className="field" placeholder="Type your full name to sign" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="cta" disabled={!agree || name.trim().length < 3 || busy} onClick={sign}>Accept and continue</button>{(!agree || name.trim().length < 3) && <p className="text-sm text-amber-800">Tick the box and type your full name (at least 3 letters) to continue.</p>}</>}
    </div>
  );
}

const saveMe = (user) => async (b) => { await api.patch('/me', b); Object.assign(user, b); };

export default function Vendor() {
  const [, bump] = useState(0);
  const refresh = () => bump((n) => n + 1);
  return <Shell role="vendor" tabs={['Orders', 'Menu', 'My kitchen', 'Earnings']}>{(t, user) => {
    if (user.status !== 'approved') return t === 'My kitchen' ? <Kitchen user={user} /> : <Empty>Your kitchen is {user.status}. An admin must approve it before you can sell. You can update your details in My kitchen.</Empty>;
    if (!user.contractAcceptedAt) return <Contract user={user} onDone={refresh} />;
    const ok = user.deliveryTimes?.length && user.deliveryValidUntil >= today();
    const body = t === 'My kitchen' ? <div className="space-y-4"><DeliveryPlace owner={user} save={async (b) => { await saveMe(user)(b); refresh(); }} /><DeliverySettings owner={user} save={saveMe(user)} onDone={refresh} /><Kitchen user={user} /><Discounts owner={user} save={saveMe(user)} /><details><summary className="cursor-pointer text-sm font-medium">My signed agreement</summary><div className="mt-3"><Contract user={user} /></div></details></div>
      : t === 'Menu' ? <MenuManager owner={user} /> : t === 'Earnings' ? <Earnings user={user} /> : <div className="space-y-6"><Orders /><section><h2 className="mb-3 text-lg">Notifications</h2><Notes /></section></div>;
    return <>{!user.geo?.lat && t !== 'My kitchen' && <p role="alert" className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm">Pin your kitchen on the map in My kitchen. Customers can’t order until you do.</p>}{!ok && t !== 'My kitchen' && <p role="alert" className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm">Set your delivery times in My kitchen. Customers can’t order from you until you do.</p>}{body}</>;
  }}</Shell>;
}
