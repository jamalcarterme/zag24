'use client';
import { useEffect, useRef } from 'react';
import { api } from '@/lib/api';
import { Shell, useData, naira, Badge, Empty, Notes, Stat } from '@/components/ui';

const route = (a, b) => `https://www.google.com/maps/dir/?api=1${a?.lat ? `&origin=${a.lat},${a.lng}` : ''}&destination=${b.lat},${b.lng}`;
const MapLink = ({ to, from, children }) => to?.lat ? <a className="ghost" target="_blank" rel="noreferrer" href={route(from, to)}>{children}</a> : null;

function Jobs({ go }) {
  const [jobs, reload] = useData('/rider/jobs'), seen = useRef();
  useEffect(() => { const t = setInterval(reload, 15000); return () => clearInterval(t); }, [reload]);
  useEffect(() => {
    const fresh = seen.current && jobs.some((j) => !seen.current.has(j.id));
    if (fresh) { navigator.vibrate?.(400); if (window.Notification?.permission === 'granted') try { new Notification('New Zag24 delivery'); } catch {} }
    seen.current = new Set(jobs.map((j) => j.id));
  }, [jobs]);
  return <div className="space-y-3">
    <button className="ghost" onClick={() => window.Notification?.requestPermission()}>Turn on order alerts</button>
    {!jobs.length && <Empty>No deliveries waiting. Keep this page open and new ones appear here.</Empty>}
    <div className="grid3">{jobs.map((j) => <article key={j.id} className="panel space-y-2 text-sm"><h3>{j.pickup?.name}</h3><p>{j.pickup?.address}</p><p>{j.km} km trip, {j.date} {j.time}</p><p className="font-semibold">{naira(j.deliveryFee)} delivery fee</p>
      <div className="flex flex-wrap gap-2"><button className="cta" onClick={() => api.post('/rider/jobs/' + j.id).then(() => go('My deliveries')).finally(reload)}>Take delivery</button><MapLink to={j.pickup}>See kitchen</MapLink></div></article>)}</div></div>;
}
function Mine() {
  const [list, reload] = useData('/orders');
  useEffect(() => { const t = setInterval(reload, 15000); return () => clearInterval(t); }, [reload]);
  const set = (o, status) => api.patch('/rider/orders/' + o.id, { status }).then(reload);
  if (!list.length) return <Empty>You have not taken a delivery yet.</Empty>;
  return <div className="grid3">{list.map((o) => <article key={o.id} className="panel space-y-2 text-sm"><Badge s={o.status} />
    <h3>{o.pickup?.name} to {o.recipient?.name || o.customerName}</h3><p>{o.address}</p><p>{o.date} {o.time}, fee {naira(o.deliveryFee)}</p>
    {!['delivered', 'rejected'].includes(o.status) && <><div className="flex flex-wrap gap-2"><a className="ghost" href={'tel:' + o.phone}>Call customer</a><a className="ghost" href={'tel:' + o.pickup?.phone}>Call kitchen</a><MapLink to={o.pickup}>Go to kitchen</MapLink><MapLink from={o.pickup} to={o.drop}>Go to customer</MapLink></div>
      <div className="flex gap-2">{o.status === 'preparing' ? <><button className="cta" onClick={() => set(o, 'out_for_delivery')}>I have the food</button><button className="ghost" onClick={() => set(o, 'released')}>Drop job</button></> : <button className="cta" onClick={() => set(o, 'delivered')}>Mark delivered</button>}</div></>}
  </article>)}</div>;
}
function Account({ user }) {
  const [orders] = useData('/orders'), done = orders.filter((o) => o.status === 'delivered');
  return <div className="space-y-4"><div className="grid3"><Stat label="Delivered" value={done.length} /><Stat label="Delivery fees earned" value={naira(done.reduce((s, o) => s + o.deliveryFee, 0))} /></div><p className="text-sm">{user.phone}, {user.vehicle}</p><Notes /></div>;
}
export default function Rider() {
  return <Shell role="rider" tabs={['Deliveries', 'My deliveries', 'Account']}>{(t, user, go) => user.status !== 'approved' ? <Empty>Your rider account is {user.status}. An admin must approve it before you can take deliveries.</Empty>
    : t === 'Deliveries' ? <Jobs go={go} /> : t === 'My deliveries' ? <Mine /> : <Account user={user} />}</Shell>;
}
