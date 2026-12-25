'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { MenuManager, Discounts, DeliverySettings } from '@/components/KitchenTools';
import { Shell, useData, naira, Badge, Empty, Notes, Stat } from '@/components/ui';

const Row = ({ title, status, children }) => <div className="panel mb-2 flex flex-wrap items-center justify-between gap-2 text-sm"><span className="break-all">{title}</span><span className="flex items-center gap-2">{status && <Badge s={status} />}{children}</span></div>;

function Overview() {
  const [users] = useData('/admin/users'), [orders] = useData('/orders'), [subs] = useData('/subscriptions'), [pays] = useData('/payments');
  const stats = [['Customers', users.filter((u) => u.role === 'customer').length], ['Vendors', users.filter((u) => u.role === 'vendor').length], ['Pending vendors', users.filter((u) => u.role === 'vendor' && u.status === 'pending').length], ['Orders', orders.length], ['Subscriptions', subs.length], ['Pending payments', pays.filter((p) => p.status === 'pending').length], ['Verified revenue', naira(pays.filter((p) => p.status === 'verified').reduce((s, p) => s + p.amount, 0))]];
  return <div className="grid3">{stats.map(([k, v]) => <Stat key={k} label={k} value={v} />)}</div>;
}
function Users({ role }) {
  const [users, reload] = useData('/admin/users');
  const set = (u, status) => api.patch('/admin/users/' + u.id, { status }).then(reload);
  const [q, setQ] = useState('');
  const all = users.filter((u) => u.role === role);
  if (!all.length) return <Empty>No accounts yet.</Empty>;
  const list = all.filter((u) => (u.name + u.email).toLowerCase().includes(q.toLowerCase()));
  return <><input className="field mb-3 max-w-sm" placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} />{list.map((u) => <Row key={u.id} title={`${u.name} (${u.email})${role === 'vendor' ? (u.contractAcceptedAt ? ' · contract signed' : ' · contract not signed') : ''}`} status={u.status}>
    {role === 'vendor' ? <>{u.status !== 'approved' && <button className="cta" onClick={() => set(u, 'approved')}>Approve</button>}{u.status !== 'rejected' && <button className="ghost" onClick={() => set(u, 'rejected')}>Reject</button>}</>
      : <button className="ghost" onClick={() => set(u, u.status === 'suspended' ? 'active' : 'suspended')}>{u.status === 'suspended' ? 'Restore' : 'Suspend'}</button>}</Row>)}</>;
}
function Payments() {
  const [pays, reload] = useData('/payments');
  if (!pays.length) return <Empty>No payment confirmations yet.</Empty>;
  return pays.map((p) => <Row key={p.id} title={`${naira(p.amount)} from ${p.senderName}, ref ${p.reference} (${p.customerName})`} status={p.status}>
    {p.status === 'pending' && <><button className="cta" onClick={() => api.patch('/payments/' + p.id, { status: 'verified' }).then(reload)}>Verify</button><button className="ghost" onClick={() => api.patch('/payments/' + p.id, { status: 'rejected' }).then(reload)}>Reject</button></>}</Row>);
}
function List({ path, label }) {
  const [list] = useData(path);
  return list.length ? list.map((x) => <Row key={x.id} title={label(x)} status={x.status} />) : <Empty>No records yet.</Empty>;
}
function Menus() {
  const [users] = useData('/admin/users'), [vid, setVid] = useState('');
  const vendors = users.filter((u) => u.role === 'vendor'), v = vendors.find((x) => x.id === vid);
  const save = (b) => api.patch('/admin/users/' + vid, b).then(() => Object.assign(v, b));
  return <div className="space-y-4"><select className="field max-w-sm" value={vid} onChange={(e) => setVid(e.target.value)} aria-label="Kitchen"><option value="">Choose a kitchen</option>{vendors.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
    {v ? <><MenuManager key={v.id} owner={v} /><Discounts key={'d' + v.id} owner={v} save={save} /><DeliverySettings key={'t' + v.id} owner={v} save={save} /></> : <Empty>Choose a kitchen to manage its menu, prices, photos, discounts and delivery times.</Empty>}</div>;
}
export default function Admin() {
  return <Shell role="admin" tabs={['Overview', 'Payments', 'Vendors', 'Menus', 'Customers', 'Orders', 'Subscriptions', 'Activity', 'Notifications']}>{(t) =>
    t === 'Notifications' ? <Notes /> : t === 'Menus' ? <Menus key="m" /> : t === 'Overview' ? <Overview /> : t === 'Payments' ? <Payments /> : t === 'Vendors' ? <Users key="v" role="vendor" /> : t === 'Customers' ? <Users key="c" role="customer" /> :
    t === 'Activity' ? <List key="a" path="/admin/audit-logs" label={(x) => `${new Date(x.at).toLocaleString()}: ${x.actor} ${x.action}`} /> :
    <List key={t} path={'/' + t.toLowerCase()} label={(x) => `${x.customerName}: ${x.items.map((i) => i.name).join(', ')} (${naira(x.total)})`} />}</Shell>;
}
