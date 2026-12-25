'use client';
import { X } from 'lucide-react';
import { activeTier, nextTier, pctFor, tiers, unit } from '@/lib/discount';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Shell, useData, naira, Badge, Empty, MealArt, Notes } from '@/components/ui';

const day = (offset, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() + offset); return d.toLocaleDateString('en-CA'); };

const mins = (t) => { const [h, rest] = t.split(':'); const [m, ap] = rest.split(' '); return ((Number(h) % 12) + (ap === 'PM' ? 12 : 0)) * 60 + Number(m); };
const slotsFor = (v, date) => (v?.deliveryTimes || []).filter((t) => date !== day(0) || mins(t) >= new Date().getHours() * 60 + new Date().getMinutes() + (v.leadHours || 0) * 60);
const recipientOk = (r) => !r || (r.name.trim() && r.phone.trim() && r.address.trim());

function Recipient({ r, setR }) {
  return <div className="space-y-2"><label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#2F5BEA]" checked={!!r} onChange={(e) => setR(e.target.checked ? { name: '', phone: '', address: '' } : null)} />Order for someone else</label>
    {r && <div className="grid3">{[['name', 'Their name'], ['phone', 'Their phone number'], ['address', 'Their delivery address']].map(([k, p]) => <input key={k} className="field" placeholder={p} value={r[k]} onChange={(e) => setR({ ...r, [k]: e.target.value })} />)}</div>}</div>;
}

function TierNote({ v }) {
  const t = tiers(v), s = v?.singleDiscount;
  if (!t.length && !s) return null;
  return <p className="inline-block rounded-full bg-[#C9A24B]/15 px-2.5 py-1 text-xs font-semibold text-[#7A5C14]">Cheaper when you buy more: {t.map((x) => `${x.min}+ meals ${x.pct}% off`).join(', ')}{s ? `${t.length ? ', ' : ''}1 plate ${s}% off` : ''}</p>;
}

function Menu({ saved, done }) {
  const [meals] = useData('/meals'), [vendors] = useData('/vendors');
  const [q, setQ] = useState(''), [vf, setVf] = useState(''), [msg, setMsg] = useState(''), [address, setAddress] = useState(saved), [date, setDate] = useState(day(1)), [r, setR] = useState(null), [qty, setQty] = useState({}), [times, setTimes] = useState({});
  const vendorOf = (m) => vendors.find((v) => v.id === m.vendorId);
  const names = [...new Set(meals.map((m) => m.vendorName))];
  const order = async (m) => {
    if (!address.trim() && !r) return setMsg('Add your delivery address first.');
    if (!recipientOk(r)) return setMsg('Fill in the other person’s details.');
    if (!times[m.id]) return setMsg('Choose a delivery time first.');
    await api.post('/orders', { items: [{ mealId: m.id, qty: qty[m.id] || 1 }], address: r ? r.address : address, date, time: times[m.id], recipient: r });
    done('My orders');
  };
  return <div className="space-y-3">
    <div className="grid3"><input className="field" placeholder="Search meals" value={q} onChange={(e) => setQ(e.target.value)} />
      <select className="field" value={vf} onChange={(e) => setVf(e.target.value)} aria-label="Kitchen"><option value="">All kitchens</option>{names.map((n) => <option key={n}>{n}</option>)}</select>
      <input className="field" placeholder="Your delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
      <label className="text-xs">Deliver on<input type="date" className="field" min={day(0)} value={date} onChange={(e) => setDate(e.target.value)} /></label></div>
    <Recipient r={r} setR={setR} />
    {msg && <p role="status" className="panel text-sm">{msg}</p>}
    <div className="grid3">{meals.filter((m) => m.available && vendorOf(m)?.deliveryTimes?.length && m.name.toLowerCase().includes(q.toLowerCase()) && (!vf || m.vendorName === vf)).map((m) => {
      const v = vendorOf(m), n = qty[m.id] || 1, pct = pctFor(v, n), at = activeTier(v, n), nt = nextTier(v, n);
      return <article key={m.id} className="panel space-y-2"><MealArt m={m} /><h3>{m.name}</h3><p className="text-sm">{m.description}</p><p className="text-xs">{m.vendorName}</p><TierNote v={v} />
        <div className="flex gap-2"><label className="text-xs">Meals<input type="number" min="1" max="99" className="field w-20" value={n} onChange={(e) => setQty({ ...qty, [m.id]: Math.max(1, Number(e.target.value) || 1) })} /></label>
          <label className="flex-1 text-xs">Delivery time<select className="field" value={times[m.id] || ''} onChange={(e) => setTimes({ ...times, [m.id]: e.target.value })}><option value="">Choose</option>{slotsFor(v, date).map((t) => <option key={t}>{t}</option>)}</select></label></div>
        {at && <p className="text-xs font-semibold text-[#7A5C14]">{at.pct}% off {at.single ? 'this plate' : `for buying ${at.min} or more`}</p>}
        {nt && <p className="text-xs">Add {nt.min - n} more to save {nt.pct}%</p>}
        <div className="flex items-center justify-between"><span>{pct > 0 && <s className="mr-1 text-xs text-neutral-400">{naira(m.price * n)}</s>}<b>{naira(unit(m.price, pct) * n)}</b></span><button className="cta" onClick={() => order(m)}>Order now</button></div></article>; })}</div></div>;
}

function Plan({ done, saved }) {
  const [meals] = useData('/meals'), [vendors] = useData('/vendors');
  const [type, setType] = useState('weekly'), [start, setStart] = useState(day(1)), [end, setEnd] = useState(day(7)), [lines, setLines] = useState({}), [address, setAddress] = useState(saved), [budget, setBudget] = useState(''), [r, setR] = useState(null);
  const span = { daily: 1, weekly: 7, monthly: 30 }[type] ?? Math.round((new Date(end) - new Date(start)) / 864e5) + 1;
  const dates = start ? Array.from({ length: Math.max(0, Math.min(span || 0, 62)) }, (_, i) => day(i, start + 'T12:00')) : [];
  const meal = (id) => meals.find((m) => m.id === id), vendorOf = (m) => vendors.find((v) => v.id === m?.vendorId);
  const all = dates.flatMap((d) => (lines[d] || []).map((l) => ({ ...l, date: d }))).filter((l) => l.mealId && meal(l.mealId));
  const qtyBy = {}; all.forEach((l) => { const id = meal(l.mealId).vendorId; qtyBy[id] = (qtyBy[id] || 0) + l.qty; });
  const pctOf = (l) => { const m = meal(l.mealId); return pctFor(vendorOf(m), qtyBy[m.vendorId]); };
  const total = all.reduce((s, l) => s + unit(meal(l.mealId).price, pctOf(l)) * l.qty, 0), listTotal = all.reduce((s, l) => s + meal(l.mealId).price * l.qty, 0);
  const setLine = (d, i, p) => setLines({ ...lines, [d]: lines[d].map((l, n) => (n === i ? { ...l, ...p } : l)) });
  const ready = all.length && (address.trim() || r) && recipientOk(r) && all.every((l) => l.time);
  const submit = async () => { await api.post('/subscriptions', { type, start: dates[0], end: dates.at(-1), address: r ? r.address : address, recipient: r, items: all.map(({ mealId, qty, time, date }) => ({ mealId, qty, time, date })) }); done('My orders'); };
  return <div className="space-y-3">
    <div className="panel grid3">
      <select className="field" value={type} onChange={(e) => setType(e.target.value)} aria-label="Plan length">{['daily', 'weekly', 'monthly', 'custom'].map((t) => <option key={t}>{t}</option>)}</select>
      <label className="text-xs">Start<input type="date" className="field" min={day(1)} value={start} onChange={(e) => setStart(e.target.value)} /></label>
      {type === 'custom' && <label className="text-xs">End (up to 62 days)<input type="date" className="field" min={start} value={end} onChange={(e) => setEnd(e.target.value)} /></label>}
      <input className="field" type="number" min="0" placeholder="Budget (₦, optional)" value={budget} onChange={(e) => setBudget(e.target.value)} />
      <input className="field" placeholder="Your delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
    </div>
    <div className="panel"><Recipient r={r} setR={setR} /></div>
    <p className="text-sm text-neutral-600">Add as many meals as you like to any day, or none. The more you buy from a kitchen, the less each meal costs.</p>
    {dates.map((d) => <div key={d} className="panel space-y-2"><div className="flex items-center justify-between"><b>{new Date(d + 'T12:00').toDateString().slice(0, 10)}</b><button type="button" className="ghost !py-1.5" onClick={() => setLines({ ...lines, [d]: [...(lines[d] || []), { mealId: '', qty: 1, time: '' }] })}>Add a meal</button></div>
      {(lines[d] || []).map((l, i) => { const m = meal(l.mealId), v = vendorOf(m); return <div key={i} className="grid gap-2 sm:grid-cols-[1fr_5rem_9rem_auto]">
        <select className="field" aria-label="Meal" value={l.mealId} onChange={(e) => setLine(d, i, { mealId: e.target.value, time: '' })}><option value="">Choose a meal</option>{meals.filter((x) => x.available && vendorOf(x)?.deliveryTimes?.length).map((x) => <option key={x.id} value={x.id}>{x.name}, {naira(x.price)} ({x.vendorName})</option>)}</select>
        <input type="number" min="1" max="99" className="field" aria-label="How many" value={l.qty} onChange={(e) => setLine(d, i, { qty: Math.max(1, Number(e.target.value) || 1) })} />
        <select className="field" aria-label="Delivery time" value={l.time} onChange={(e) => setLine(d, i, { time: e.target.value })}><option value="">Time</option>{slotsFor(v, d).map((t) => <option key={t}>{t}</option>)}</select>
        <button type="button" aria-label="Remove" className="ghost !px-3" onClick={() => setLines({ ...lines, [d]: lines[d].filter((_, n) => n !== i) })}><X className="h-4 w-4" /></button>
        {m && pctOf(l) > 0 && <p className="text-xs font-semibold text-[#7A5C14] sm:col-span-4"><s className="font-normal text-neutral-400">{naira(m.price)}</s> {naira(unit(m.price, pctOf(l)))} each, {pctOf(l)}% off</p>}</div>; })}</div>)}
    <div className="sticky bottom-20 z-10 space-y-1 rounded-2xl bg-plum-950 p-4 text-white md:bottom-2">
      <div className="flex flex-wrap items-center justify-between gap-2"><p>{all.reduce((s, l) => s + l.qty, 0)} meals, <b>{naira(total)}</b>{listTotal > total && <span className="ml-2 rounded-full bg-[#C9A24B]/25 px-2 py-0.5 text-xs text-[#EFE0B0]">You save {naira(listTotal - total)}</span>}</p><button className="cta" disabled={!ready} onClick={submit}>Subscribe now</button></div>
      {budget && <p className="text-sm text-white/70">{total > budget ? `${naira(total - budget)} over budget` : `${naira(budget - total)} left of your budget`}</p>}
      {Object.entries(qtyBy).map(([vid, n]) => { const v = vendors.find((x) => x.id === vid), at = activeTier(v, n), nt = nextTier(v, n); return <p key={vid} className="text-xs text-white/70">{v?.name}: {n} meals{at ? `, ${at.pct}% off applied` : ''}{nt ? `. Add ${nt.min - n} more to save ${nt.pct}%` : ''}</p>; })}
    </div></div>;
}

function Purchases({ kind }) {
  const [list] = useData('/' + kind); const [payments, reload] = useData('/payments'); const [account, setAccount] = useState();
  useEffect(() => { api.get('/payments/account').then(setAccount); }, []);
  const pay = async (e, x) => { e.preventDefault(); await api.post('/payments', { ...Object.fromEntries(new FormData(e.target)), refType: kind, refId: x.id, amount: x.total }); reload(); };
  if (!list.length) return <Empty>{kind === 'orders' ? 'No orders yet.' : 'No meal plan yet.'}</Empty>;
  return <div className="space-y-3">{list.map((x) => {
    const p = payments.find((p) => p.refId === x.id);
    return <article key={x.id} className="panel space-y-2"><div className="flex justify-between"><b>{naira(x.total)}</b><Badge s={x.status} /></div>
      {x.recipient?.name && <p className="text-xs">For {x.recipient.name}</p>}<ul className="text-sm">{x.items.map((i, n) => <li key={n}>{i.date || x.date} {i.qty || 1} × {i.name}{(i.time || x.time) && `, ${i.time || x.time}`}{i.listPrice > i.price && ` (${Math.round((1 - i.price / i.listPrice) * 100)}% off)`}</li>)}</ul>
      {x.status === 'pending_payment' && (p?.status === 'pending' ? <p className="text-sm">Payment sent for verification.</p> :
        <form onSubmit={(e) => pay(e, x)} className="space-y-2 rounded-xl bg-cream p-3 text-sm"><p>Transfer {naira(x.total)} to {account?.bank} {account?.accountNumber}, {account?.accountName}.</p>
          <input className="field" name="senderName" placeholder="Sender’s account name" required /><input className="field" name="reference" placeholder="Transfer reference" required /><button className="cta">I have paid</button></form>)}
    </article>; })}</div>;
}

function Preferences({ user }) {
  const [saved, setSaved] = useState(false); const p = user.preferences || {};
  const save = async (e) => { e.preventDefault(); const f = new FormData(e.target); const body = { diet: f.get('diet'), allergies: f.get('allergies'), meals: f.getAll('meals'), spice: f.get('spice') }; await api.put('/me/preferences', body); user.preferences = body; setSaved(true); };
  return <form onSubmit={save} className="panel max-w-lg space-y-3"><h2>Your food preferences</h2>
    <label className="block text-sm">Diet<select name="diet" className="field" defaultValue={p.diet}>{['No restriction', 'Vegetarian', 'Vegan', 'Halal', 'Low sugar'].map((o) => <option key={o}>{o}</option>)}</select></label>
    <input name="allergies" className="field" placeholder="Allergies or foods to avoid" defaultValue={p.allergies} />
    <fieldset className="flex gap-4 text-sm"><legend>Meals you plan for</legend>{['Breakfast', 'Lunch', 'Dinner'].map((m) => <label key={m}><input type="checkbox" name="meals" value={m} defaultChecked={p.meals?.includes(m)} /> {m}</label>)}</fieldset>
    <label className="block text-sm">Pepper level<select name="spice" className="field" defaultValue={p.spice}><option>Mild</option><option>Medium</option><option>Hot</option></select></label>
    <button className="cta">Save preferences</button>{saved && <p role="status" className="text-sm">Preferences saved.</p>}</form>;
}

export default function Customer() {
  return <Shell role="customer" tabs={['Order', 'Meal plan', 'My orders', 'Account']}>{(t, user, setTab) => {
    const saved = user.address || '';
    if (t === 'Order') return <Menu saved={saved} done={setTab} />;
    if (t === 'Meal plan') return <Plan saved={saved} done={setTab} />;
    if (t === 'My orders') return <div className="space-y-6"><section><h2 className="mb-3 text-lg">Single orders</h2><Purchases kind="orders" /></section><section><h2 className="mb-3 text-lg">Meal plans</h2><Purchases kind="subscriptions" /></section></div>;
    return <div className="space-y-6"><Preferences user={user} /><section><h2 className="mb-3 text-lg">Notifications</h2><Notes /></section></div>;
  }}</Shell>;
}
