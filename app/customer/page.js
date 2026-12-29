'use client';
import { X } from 'lucide-react';
import { activeTier, nextTier, pctFor, tiers, unit } from '@/lib/discount';
import { useEffect, useState } from 'react';
import MapPicker from '@/components/MapPicker';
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

// Food and delivery are paid together, in one go.
const checkout = async (kind, body) => {
  const x = await api.post('/' + kind, body);
  const { authorizationUrl } = await api.post('/payments', { refType: kind, refId: x.id });
  window.location.assign(authorizationUrl);
};
function useWhere(user) {
  const [phone, setPhone] = useState(user.phone || ''), [drop, setDrop] = useState(user.geo?.lat ? user.geo : null);
  return { phone, setPhone, drop, setDrop };
}
function Where({ w, r, address }) {
  return <div className="panel space-y-3">
    {!r && <input className="field" type="tel" aria-label="Phone number" placeholder="Phone number for the rider" value={w.phone} onChange={(e) => w.setPhone(e.target.value)} />}
    <MapPicker label={r ? 'Pin their location' : 'Pin where to deliver'} value={w.drop} onChange={(g) => { w.setDrop(g); if (!r) api.patch('/me', { geo: g, phone: w.phone, address }).catch(() => {}); }} />
  </div>;
}
function useQuote(items, drop) {
  const [quote, setQuote] = useState({});
  const key = JSON.stringify([items, drop]);
  useEffect(() => {
    setQuote({});
    if (!drop || !items.length || items.some((i) => !i.time)) return;
    let live = true;
    const t = setTimeout(() => api.post('/quote', { items, drop }).then((q) => live && setQuote(q), (e) => live && setQuote({ error: e.message })), 400);
    return () => { live = false; clearTimeout(t); };
  }, [key]); // eslint-disable-line
  return quote;
}
function Total({ q }) {
  if (q.error) return <p role="alert" className="text-sm">{q.error}</p>;
  return q.total ? <p className="text-sm">Food {naira(q.food)} + delivery {naira(q.delivery)} ({q.km} km) = <b>{naira(q.total)}</b></p> : null;
}
// Price check for one meal, shown once a time is chosen.
function MealQuote({ item, drop }) { return <Total q={useQuote([item], drop)} />; }

function TierNote({ v }) {
  const t = tiers(v), s = v?.singleDiscount;
  if (!t.length && !s) return null;
  return <p className="inline-block rounded-full bg-[#C9A24B]/15 px-2.5 py-1 text-xs font-semibold text-[#7A5C14]">Cheaper when you buy more: {t.map((x) => `${x.min}+ meals ${x.pct}% off`).join(', ')}{s ? `${t.length ? ', ' : ''}1 plate ${s}% off` : ''}</p>;
}

function Menu({ saved, user }) {
  const w = useWhere(user);
  const [meals] = useData('/meals'), [vendors] = useData('/vendors');
  const [q, setQ] = useState(''), [vf, setVf] = useState(''), [msg, setMsg] = useState(''), [address, setAddress] = useState(saved), [date, setDate] = useState(day(1)), [r, setR] = useState(null), [qty, setQty] = useState({}), [times, setTimes] = useState({});
  const vendorOf = (m) => vendors.find((v) => v.id === m.vendorId);
  const names = [...new Set(meals.map((m) => m.vendorName))];
  const order = async (m) => {
    if (!address.trim() && !r) return setMsg('Add your delivery address first.');
    if (!recipientOk(r)) return setMsg('Fill in the other person’s details.');
    if (!times[m.id]) return setMsg('Choose a delivery time first.');
    if (!w.drop) return setMsg('Pin the delivery location on the map first.');
    if (!r && !w.phone.trim()) return setMsg('Add your phone number first.');
    await checkout('orders', { items: [{ mealId: m.id, qty: qty[m.id] || 1 }], address: r ? r.address : address, date, time: times[m.id], recipient: r, drop: w.drop, phone: w.phone });
  };
  return <div className="space-y-3">
    <div className="grid3"><input className="field" placeholder="Search meals" value={q} onChange={(e) => setQ(e.target.value)} />
      <select className="field" value={vf} onChange={(e) => setVf(e.target.value)} aria-label="Kitchen"><option value="">All kitchens</option>{names.map((n) => <option key={n}>{n}</option>)}</select>
      <input className="field" placeholder="Your delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
      <label className="text-xs">Deliver on<input type="date" className="field" min={day(0)} value={date} onChange={(e) => setDate(e.target.value)} /></label></div>
    <Recipient r={r} setR={(x) => { if (!x !== !r) w.setDrop(x ? null : user.geo?.lat ? user.geo : null); setR(x); }} />
    <Where w={w} r={r} address={address} />
    {msg && <p role="status" className="panel text-sm">{msg}</p>}
    {!meals.some((m) => m.available && vendorOf(m)?.deliveryTimes?.length) && <Empty>No meals are available right now. Please check back soon.</Empty>}
    <div className="grid3">{meals.filter((m) => m.available && vendorOf(m)?.deliveryTimes?.length && m.name.toLowerCase().includes(q.toLowerCase()) && (!vf || m.vendorName === vf)).map((m) => {
      const v = vendorOf(m), n = qty[m.id] || 1, pct = pctFor(v, n), at = activeTier(v, n), nt = nextTier(v, n);
      return <article key={m.id} className="panel space-y-2"><MealArt m={m} /><h3>{m.name}</h3><p className="text-sm">{m.description}</p><p className="text-xs">{m.vendorName}</p><TierNote v={v} />
        <div className="flex gap-2"><label className="text-xs">Meals<input type="number" min="1" max="99" className="field w-20" value={n} onChange={(e) => setQty({ ...qty, [m.id]: Math.max(1, Number(e.target.value) || 1) })} /></label>
          <label className="flex-1 text-xs">Delivery time<select className="field" value={times[m.id] || ''} onChange={(e) => setTimes({ ...times, [m.id]: e.target.value })}><option value="">Choose</option>{slotsFor(v, date).map((t) => <option key={t}>{t}</option>)}</select></label></div>
        {at && <p className="text-xs font-semibold text-[#7A5C14]">{at.pct}% off {at.single ? 'this plate' : `for buying ${at.min} or more`}</p>}
        {nt && <p className="text-xs">Add {nt.min - n} more to save {nt.pct}%</p>}
        {times[m.id] && <MealQuote item={{ mealId: m.id, qty: n, date, time: times[m.id] }} drop={w.drop} />}
        <div className="flex items-center justify-between"><span>{pct > 0 && <s className="mr-1 text-xs text-neutral-400">{naira(m.price * n)}</s>}<b>{naira(unit(m.price, pct) * n)}</b></span><button className="cta" onClick={() => order(m)}>Order and pay</button></div></article>; })}</div></div>;
}

function Plan({ saved, user }) {
  const w = useWhere(user);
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
  const items = all.map(({ mealId, qty, time, date }) => ({ mealId, qty, time, date }));
  const q = useQuote(items, w.drop);
  const ready = q.total && (r || w.phone.trim()) && (address.trim() || r) && recipientOk(r) && all.every((l) => l.time);
  const submit = () => checkout('subscriptions', { type, start: dates[0], end: dates.at(-1), address: r ? r.address : address, recipient: r, items, drop: w.drop, phone: w.phone });
  return <div className="space-y-3">
    <div className="panel grid3">
      <select className="field" value={type} onChange={(e) => setType(e.target.value)} aria-label="Plan length">{['daily', 'weekly', 'monthly', 'custom'].map((t) => <option key={t}>{t}</option>)}</select>
      <label className="text-xs">Start<input type="date" className="field" min={day(1)} value={start} onChange={(e) => setStart(e.target.value)} /></label>
      {type === 'custom' && <label className="text-xs">End (up to 62 days)<input type="date" className="field" min={start} value={end} onChange={(e) => setEnd(e.target.value)} /></label>}
      <input className="field" type="number" min="0" placeholder="Budget (₦, optional)" value={budget} onChange={(e) => setBudget(e.target.value)} />
      <input className="field" placeholder="Your delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
    </div>
    <div className="panel"><Recipient r={r} setR={(x) => { if (!x !== !r) w.setDrop(x ? null : user.geo?.lat ? user.geo : null); setR(x); }} /></div>
    <Where w={w} r={r} address={address} />
    <p className="text-sm text-neutral-600">Add as many meals as you like to any day, or none. The more you buy from a kitchen, the less each meal costs.</p>
    {dates.map((d) => <div key={d} className="panel space-y-2"><div className="flex items-center justify-between"><b>{new Date(d + 'T12:00').toDateString().slice(0, 10)}</b><button type="button" className="ghost !py-1.5" onClick={() => setLines({ ...lines, [d]: [...(lines[d] || []), { mealId: '', qty: 1, time: '' }] })}>Add a meal</button></div>
      {(lines[d] || []).map((l, i) => { const m = meal(l.mealId), v = vendorOf(m); return <div key={i} className="grid gap-2 sm:grid-cols-[1fr_5rem_9rem_auto]">
        <select className="field" aria-label="Meal" value={l.mealId} onChange={(e) => setLine(d, i, { mealId: e.target.value, time: '' })}><option value="">Choose a meal</option>{meals.filter((x) => x.available && vendorOf(x)?.deliveryTimes?.length).map((x) => <option key={x.id} value={x.id}>{x.name}, {naira(x.price)} ({x.vendorName})</option>)}</select>
        <input type="number" min="1" max="99" className="field" aria-label="How many" value={l.qty} onChange={(e) => setLine(d, i, { qty: Math.max(1, Number(e.target.value) || 1) })} />
        <select className="field" aria-label="Delivery time" value={l.time} onChange={(e) => setLine(d, i, { time: e.target.value })}><option value="">Time</option>{slotsFor(v, d).map((t) => <option key={t}>{t}</option>)}</select>
        <button type="button" aria-label="Remove" className="ghost !px-3" onClick={() => setLines({ ...lines, [d]: lines[d].filter((_, n) => n !== i) })}><X className="h-4 w-4" /></button>
        {m && pctOf(l) > 0 && <p className="text-xs font-semibold text-[#7A5C14] sm:col-span-4"><s className="font-normal text-neutral-400">{naira(m.price)}</s> {naira(unit(m.price, pctOf(l)))} each, {pctOf(l)}% off</p>}</div>; })}</div>)}
    <div className="sticky bottom-20 z-10 space-y-1 rounded-2xl bg-plum-950 p-4 text-white md:bottom-2">
      <div className="flex flex-wrap items-center justify-between gap-2"><p>{all.reduce((s, l) => s + l.qty, 0)} meals, <b>{naira(total)}</b>{listTotal > total && <span className="ml-2 rounded-full bg-[#C9A24B]/25 px-2 py-0.5 text-xs text-[#EFE0B0]">You save {naira(listTotal - total)}</span>}</p><button className="cta" disabled={!ready} onClick={submit}>Subscribe and pay</button></div>
      <Total q={q} />
      {budget && <p className="text-sm text-white/70">{(q.total || total) > budget ? `${naira((q.total || total) - budget)} over budget` : `${naira(budget - (q.total || total))} left of your budget`}</p>}
      {Object.entries(qtyBy).map(([vid, n]) => { const v = vendors.find((x) => x.id === vid), at = activeTier(v, n), nt = nextTier(v, n); return <p key={vid} className="text-xs text-white/70">{v?.name}: {n} meals{at ? `, ${at.pct}% off applied` : ''}{nt ? `. Add ${nt.min - n} more to save ${nt.pct}%` : ''}</p>; })}
    </div></div>;
}

function Purchases({ kind }) {
  const [list] = useData('/' + kind); const [, reload] = useData('/payments'); const [error, setError] = useState('');
  const pay = async (x) => { setError(''); try { const { authorizationUrl } = await api.post('/payments', { refType: kind, refId: x.id }); window.location.assign(authorizationUrl); } catch (e) { setError(e.message); reload(); } };
  if (!list.length) return <Empty>{kind === 'orders' ? 'No orders yet.' : 'No meal plan yet.'}</Empty>;
  return <div className="space-y-3">{list.map((x) => {
    return <article key={x.id} className="panel space-y-2"><div className="flex justify-between"><b>{naira(x.total)}</b><Badge s={x.status} /></div>
      {x.deliveryFee > 0 && <p className="text-xs">Includes {naira(x.deliveryFee)} delivery</p>}{x.riderName && <p className="text-sm">Rider: {x.riderName}, <a className="underline" href={'tel:' + x.riderPhone}>{x.riderPhone}</a></p>}
      {x.recipient?.name && <p className="text-xs">For {x.recipient.name}</p>}<ul className="text-sm">{x.items.map((i, n) => <li key={n}>{i.date || x.date} {i.qty || 1} × {i.name}{(i.time || x.time) && `, ${i.time || x.time}`}{i.listPrice > i.price && ` (${Math.round((1 - i.price / i.listPrice) * 100)}% off)`}</li>)}</ul>
      {x.status === 'pending_payment' && <div><button className="cta" onClick={() => pay(x)}>Pay {naira(x.total)} with Paystack</button>{error && <p role="alert" className="text-sm">{error}</p>}</div>}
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
  return <Shell role="customer" tabs={['Order', 'Meal plan', 'My orders', 'Account']}>{(t, user) => {
    const saved = user.address || '';
    if (t === 'Order') return <Menu saved={saved} user={user} />;
    if (t === 'Meal plan') return <Plan saved={saved} user={user} />;
    if (t === 'My orders') return <div className="space-y-6"><section><h2 className="mb-3 text-lg">Single orders</h2><Purchases kind="orders" /></section><section><h2 className="mb-3 text-lg">Meal plans</h2><Purchases kind="subscriptions" /></section></div>;
    return <div className="space-y-6"><Preferences user={user} /><section><h2 className="mb-3 text-lg">Notifications</h2><Notes /></section></div>;
  }}</Shell>;
}
