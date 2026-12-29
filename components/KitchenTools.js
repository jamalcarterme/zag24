'use client';
import { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '@/lib/api';
import { MAX_DISCOUNT, tiers } from '@/lib/discount';
import MapPicker from './MapPicker';
import { useData, naira, Empty, MealArt } from './ui';

const SLOTS = ['8:00 AM', '10:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '8:00 PM'];
const todayStr = () => new Date().toLocaleDateString('en-CA');

export function MenuManager({ owner }) {
  const [all, reload] = useData('/meals'), [edit, setEdit] = useState({}), [imgs, setImgs] = useState([]), [busy, setBusy] = useState(false);
  const start = (m) => { setEdit(m); setImgs(m.images || (m.image ? [m.image] : [])); };
  const save = async (e) => {
    e.preventDefault(); const form = e.target, f = new FormData(form); setBusy(true);
    try {
      const added = await Promise.all(f.getAll('photos').filter((x) => x.size).map((x) => api.upload(x).then((r) => r.url)));
      const images = [...imgs, ...added];
      const body = { name: f.get('name'), description: f.get('description'), price: Number(f.get('price')), images, image: images[0] || '', available: edit.available ?? true, vendorId: owner.id };
      await (edit.id ? api.put('/meals/' + edit.id, body) : api.post('/meals', body));
      setEdit({}); setImgs([]); form.reset(); reload();
    } finally { setBusy(false); }
  };
  return (
    <div className="space-y-4">
      <form key={edit.id || 'new'} onSubmit={save} className="panel grid3">
        <input className="field" name="name" placeholder="Food name" defaultValue={edit.name} required maxLength={80} />
        <input className="field" name="price" type="number" min="1" placeholder="Price (₦)" defaultValue={edit.price} required />
        <input className="field" name="photos" type="file" multiple accept="image/*" aria-label="Photos (optional)" />
        <input className="field sm:col-span-2" name="description" placeholder="Short description" defaultValue={edit.description} required maxLength={300} />
        <button className="cta" disabled={busy}>{busy ? 'Saving…' : edit.id ? 'Save changes' : 'Add food'}</button>
        <p className="text-xs text-neutral-500 sm:col-span-3">Photos are optional. Add as many as you like, of any size. We shrink them automatically.</p>
        {imgs.length > 0 && <div className="flex flex-wrap gap-2 sm:col-span-3">{imgs.map((u, i) => <span key={i} className="relative"><img src={u} alt="" className="h-16 w-16 rounded-lg object-cover" /><button type="button" aria-label="Remove photo" onClick={() => setImgs(imgs.filter((_, n) => n !== i))} className="absolute -right-1 -top-1 rounded-full bg-plum p-0.5 text-white"><X className="h-3 w-3" /></button></span>)}</div>}
      </form>
      {all.filter((m) => m.vendorId === owner.id).length === 0 ? <Empty>No meals yet. Add your first meal above.</Empty> :
        <div className="grid3">{all.filter((m) => m.vendorId === owner.id).map((m) => <article key={m.id} className="panel space-y-2"><MealArt m={m} /><h3>{m.name}</h3><p>{naira(m.price)}</p>
          <div className="flex flex-wrap gap-2"><button className="ghost" onClick={() => start(m)}>Edit</button>
            <button className="ghost" onClick={() => api.put('/meals/' + m.id, { ...m, available: !m.available }).then(reload)}>{m.available ? 'Mark sold out' : 'Mark available'}</button>
            <button className="ghost" onClick={() => confirm(`Delete ${m.name}?`) && api.del('/meals/' + m.id).then(reload)}>Delete</button></div></article>)}</div>}
    </div>
  );
}

export function Discounts({ owner, save }) {
  const [rows, setRows] = useState(tiers(owner).length ? tiers(owner) : [{ min: 5, pct: 3 }]), [single, setSingle] = useState(owner.singleDiscount || 0), [ok, setOk] = useState(false);
  const set = (i, k, v) => { setOk(false); setRows(rows.map((r, n) => (n === i ? { ...r, [k]: Number(v) } : r))); };
  const submit = async () => {
    const clean = rows.filter((r) => r.min > 0 && r.pct > 0).map((r) => ({ min: Math.floor(r.min), pct: Math.min(MAX_DISCOUNT, r.pct) })).sort((a, b) => a.min - b.min);
    await save({ discountTiers: clean, singleDiscount: Math.min(MAX_DISCOUNT, Number(single) || 0) }); setRows(clean.length ? clean : [{ min: 5, pct: 3 }]); setOk(true);
  };
  return (
    <div className="panel max-w-xl space-y-3"><h2 className="text-lg">Discounts: the more they buy, the cheaper</h2>
      <p className="text-sm text-neutral-500">The discount applies automatically to every meal from this kitchen once the total number of meals in an order or plan reaches your number. Customers see the reduced price. Maximum {MAX_DISCOUNT}%.</p>
      {rows.map((r, i) => <div key={i} className="flex flex-wrap items-center gap-2 text-sm">Buy<input type="number" min="1" className="field w-20" value={r.min} onChange={(e) => set(i, 'min', e.target.value)} aria-label="Number of meals" />or more meals, get<input type="number" min="1" max={MAX_DISCOUNT} className="field w-20" value={r.pct} onChange={(e) => set(i, 'pct', e.target.value)} aria-label="Percent off" />% off
        <button type="button" aria-label="Remove" className="ghost !px-3 !py-2" onClick={() => setRows(rows.filter((_, n) => n !== i))}><X className="h-4 w-4" /></button></div>)}
      <button type="button" className="ghost" onClick={() => setRows([...rows, { min: (rows.at(-1)?.min || 0) + 5, pct: (rows.at(-1)?.pct || 0) + 2 }])}>Add another level</button>
      <label className="block text-sm">Optional discount when someone buys just one plate (%)<input type="number" min="0" max={MAX_DISCOUNT} className="field mt-1" value={single} onChange={(e) => { setOk(false); setSingle(e.target.value); }} /></label>
      <button className="cta" onClick={submit}>Save discounts</button>{ok && <p role="status" className="text-sm">Saved.</p>}
    </div>
  );
}

export function DeliverySettings({ owner, save, onDone }) {
  const [sel, setSel] = useState(owner.deliveryTimes || []), [period, setPeriod] = useState(owner.deliveryPeriod || 'weekly'), [lead, setLead] = useState(owner.leadHours ?? 1), [saved, setSaved] = useState(false);
  const active = owner.deliveryTimes?.length && owner.deliveryValidUntil >= todayStr();
  const submit = async () => { const until = new Date(); until.setDate(until.getDate() + (period === 'monthly' ? 30 : 7)); await save({ deliveryTimes: sel, deliveryPeriod: period, leadHours: Number(lead), deliveryValidUntil: until.toLocaleDateString('en-CA') }); setSaved(true); onDone?.(); };
  return (
    <div className="panel max-w-xl space-y-3"><h2 className="text-lg">Delivery times (required)</h2>
      <p className="text-sm text-neutral-500">Customers choose from these times. Pick times that suit your kitchen. You can change them every week or every month.</p>
      <div className="flex flex-wrap gap-2">{SLOTS.map((t) => { const on = sel.includes(t); return <button type="button" key={t} aria-pressed={on} onClick={() => setSel(on ? sel.filter((x) => x !== t) : [...sel, t])} className={on ? 'btn' : 'ghost'}>{t}</button>; })}</div>
      <label className="block text-sm">Customers must order at least this long before delivery<select className="field mt-1" value={lead} onChange={(e) => setLead(e.target.value)}>{[0, 1, 2, 3, 6].map((h) => <option key={h} value={h}>{h === 0 ? 'No minimum' : `${h} hour${h > 1 ? 's' : ''}`}</option>)}</select></label>
      <label className="block text-sm">I will update these every<select className="field mt-1" value={period} onChange={(e) => setPeriod(e.target.value)}><option value="weekly">Week</option><option value="monthly">Month</option></select></label>
      {active ? <p className="text-sm">Current times are valid until {owner.deliveryValidUntil}.</p> : <p className="text-sm text-amber-800">No active delivery times, so customers can’t order from this kitchen.</p>}
      <button className="cta" disabled={!sel.length} onClick={submit}>Save delivery times</button>{saved && <p role="status" className="text-sm">Saved.</p>}
    </div>
  );
}

export function DeliveryPlace({ owner, save }) {
  const [geo, setGeo] = useState(owner.geo?.lat ? owner.geo : null), [fees, setFees] = useState({ near: 300, mid: 500, far: 800, ...owner.deliveryFees }), [ok, setOk] = useState(false);
  return <div className="panel max-w-xl space-y-3"><h2 className="text-lg">Kitchen location and delivery fees (required)</h2>
    <MapPicker label="Where riders pick up" value={geo} onChange={(g) => { setGeo(g); setOk(false); }} />
    {[['near', 'Up to 1.5 km'], ['mid', '1.5 to 3 km'], ['far', 'Over 3 km, up to 20 km']].map(([k, l]) => <label key={k} className="block text-sm">{l} (₦)<input type="number" min="0" className="field" value={fees[k]} onChange={(e) => { setFees({ ...fees, [k]: e.target.value }); setOk(false); }} /></label>)}
    <button type="button" className="cta" disabled={!geo} onClick={async () => { await save({ geo, deliveryFees: fees }); setOk(true); }}>Save location and fees</button>{ok && <p role="status" className="text-sm">Saved.</p>}</div>;
}
