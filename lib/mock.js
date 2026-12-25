import { pctFor, unit } from './discount';
// Demo backend in localStorage. Unused once NEXT_PUBLIC_API_URL is set.
const meal = (id, name, price, description) => ({ id, vendorId: 'v1', vendorName: 'Demo Kitchen', name, price, description, available: true, image: '' });
const seed = () => ({ session: null, users: [{ id: 'v1', role: 'vendor', name: 'Demo Kitchen', email: 'vendor@demo.test', status: 'approved', onboarded: true, deliveryTimes: ['12:00 PM', '1:00 PM', '6:00 PM'], deliveryPeriod: 'monthly', deliveryValidUntil: '2027-12-31', leadHours: 1, singleDiscount: 0, discountTiers: [{ min: 5, pct: 3 }, { min: 10, pct: 5 }, { min: 20, pct: 8 }] }],
  meals: [meal('m1', 'Jollof rice and chicken', 2500, 'Smoky party jollof with grilled chicken.'), meal('m2', 'Beans and plantain', 1500, 'Stewed beans with fried ripe plantain.'), meal('m3', 'Egusi and pounded yam', 3000, 'Rich egusi soup with assorted meat.')],
  orders: [], subscriptions: [], payments: [], notifications: [], logs: [] });
const uid = () => Math.random().toString(36).slice(2, 9);
export async function mock(method, path, body = {}) {
  const db = JSON.parse(localStorage.getItem('zag24') || 'null') || seed();
  const [, res, id] = path.split('/');
  const me = db.users.find((u) => u.id === db.session);
  const note = (userId, text) => db.notifications.unshift({ id: uid(), userId, text, at: new Date().toISOString() });
  const mine = (list, key) => me?.role === 'admin' ? list : list.filter((x) => x[key] === me?.id);
  const fail = (m) => { throw new Error(m); };
  let out;
  if (res === 'auth') {
    if (id === 'logout') db.session = null;
    else {
      if (id === 'google') body = { email: 'google.user@demo.test', name: 'Google User', role: body.role || 'customer' };
      let u = db.users.find((x) => x.email === body.email);
      if (id === 'register' || (id === 'google' && !u)) {
        if (u) fail('That email already has an account. Log in instead.');
        u = { id: uid(), name: body.name, email: body.email, role: body.role, status: body.role === 'vendor' ? 'pending' : 'active' };
        db.users.push(u);
        if (u.role === 'vendor') note('admin', `New vendor application: ${u.name}.`);
      } else if (!u && body.email.startsWith('admin@')) { u = { id: uid(), name: 'Admin', email: body.email, role: 'admin', status: 'active' }; db.users.push(u); }
      if (!u) fail('No account found. Create one first.');
      if (u.status === 'suspended') fail('This account is suspended.');
      db.session = u.id; out = u;
    }
  } else if (!me) fail('Log in to continue.');
  else if (res === 'me') { if (method !== 'GET') Object.assign(me, id ? { preferences: body } : body); out = me; }
  else if (res === 'vendor' && id === 'contract') { Object.assign(me, { contractAcceptedAt: new Date().toISOString(), contractVersion: body.version, contractSignedName: body.signedName }); out = me; }
  else if (res === 'vendors') out = db.users.filter((u) => u.role === 'vendor' && u.status === 'approved').map(({ id, name, location, hours, phone, deliveryTimes, deliveryValidUntil, discountTiers, singleDiscount, leadHours }) => ({ id, name, location, hours, phone, discountTiers: discountTiers || [], singleDiscount: singleDiscount || 0, leadHours: leadHours || 0, deliveryTimes: deliveryValidUntil >= new Date().toLocaleDateString('en-CA') ? deliveryTimes || [] : [] }));
  else if (res === 'meals') {
    if (method === 'POST') { const owner = me.role === 'admin' ? db.users.find((u) => u.id === body.vendorId) : me; db.meals.push({ ...body, id: uid(), vendorId: owner.id, vendorName: owner.name }); }
    if (method === 'PUT') Object.assign(db.meals.find((m) => m.id === id), body);
    if (method === 'DELETE') db.meals = db.meals.filter((m) => m.id !== id);
    out = db.meals.filter((m) => db.users.find((u) => u.id === m.vendorId)?.status === 'approved' || m.vendorId === me.id || me.role === 'admin');
  } else if (res === 'orders' || res === 'subscriptions') {
    if (method === 'POST') {
      const lines = body.items.map((i) => ({ ...i, qty: Math.max(1, Math.floor(i.qty || 1)), meal: db.meals.find((x) => x.id === i.mealId) }));
      if (lines.some((l) => !(l.time || body.time))) fail('Choose a delivery time.');
      const qty = {}; lines.forEach((l) => { qty[l.meal.vendorId] = (qty[l.meal.vendorId] || 0) + l.qty; });
      const priced = lines.map((l) => ({ ...l, price: unit(l.meal.price, pctFor(db.users.find((u) => u.id === l.meal.vendorId), qty[l.meal.vendorId])) }));
      out = { ...body, id: uid(), customerId: me.id, customerName: me.name, vendorId: lines[0].meal.vendorId,
        items: priced.map(({ meal, ...i }) => ({ ...i, name: meal.name, listPrice: meal.price, vendorId: meal.vendorId })),
        total: priced.reduce((s, l) => s + l.price * l.qty, 0), status: 'pending_payment' };
      db[res].unshift(out);
    } else if (method === 'PATCH') { const o = db.orders.find((x) => x.id === id); o.status = body.status; note(o.customerId, `Order ${o.id} is now ${body.status.replaceAll('_', ' ')}.`); }
    else out = me.role === 'vendor' ? db[res].filter((o) => o.vendorId === me.id && o.status !== 'pending_payment') : mine(db[res], 'customerId');
  } else if (res === 'payments') {
    if (id === 'account') out = { bank: 'Moniepoint', accountName: 'Not configured (demo)', accountNumber: '0000000000' };
    else if (method === 'POST') { db.payments.unshift({ ...body, id: uid(), customerId: me.id, customerName: me.name, status: 'pending' }); note('admin', `${me.name} submitted a payment to verify.`); }
    else if (method === 'PATCH') {
      const p = db.payments.find((x) => x.id === id); p.status = body.status;
      const t = db[p.refType].find((x) => x.id === p.refId);
      if (body.status === 'verified') {
        t.status = p.refType === 'orders' ? 'confirmed' : 'active';
        if (p.refType === 'orders') note(t.vendorId, `New order ${t.id}.`);
        else t.items.forEach((i) => { db.orders.unshift({ id: uid(), customerId: t.customerId, customerName: t.customerName, vendorId: i.vendorId, items: [i], total: i.price * (i.qty || 1), date: i.date, time: i.time, address: t.address, recipient: t.recipient, status: 'confirmed', subscriptionId: t.id }); note(i.vendorId, `Scheduled meal for ${i.date}.`); });
      }
      note(p.customerId, `Your payment was ${body.status}.`);
    } else out = mine(db.payments, 'customerId');
  } else if (res === 'notifications') out = db.notifications.filter((n) => n.userId === me.id || (me.role === 'admin' && n.userId === 'admin'));
  else if (res === 'admin') {
    if (me.role !== 'admin') fail('Admins only.');
    if (method === 'PATCH') { const u = db.users.find((x) => x.id === path.split('/')[3]); Object.assign(u, body); if (body.status) note(u.id, `Your account is now ${body.status}.`); }
    out = id === 'users' ? db.users : db.logs;
  }
  if (method !== 'GET' && me) db.logs.unshift({ id: uid(), actor: me.email, action: `${method} ${path}`, at: new Date().toISOString() });
  localStorage.setItem('zag24', JSON.stringify(db));
  return out ?? { ok: true };
}
