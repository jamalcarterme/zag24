import { mock } from './mock';
const BASE = process.env.NEXT_PUBLIC_API_URL;
export const isMock = !BASE;
async function request(method, path, body) {
  if (isMock) return mock(method, path, body);
  const form = body instanceof FormData;
  const res = await fetch(BASE + path, { method, credentials: 'include',
    headers: body && !form ? { 'Content-Type': 'application/json' } : {},
    body: body && (form ? body : JSON.stringify(body)) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed. Try again.');
  return data;
}
async function shrink(file) {
  try {
    const bmp = await createImageBitmap(file), s = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((ok) => c.toBlob((b) => ok(b || file), 'image/jpeg', 0.78));
  } catch { return file; }
}
export const api = {
  get: (p) => request('GET', p), post: (p, b) => request('POST', p, b),
  put: (p, b) => request('PUT', p, b), patch: (p, b) => request('PATCH', p, b), del: (p) => request('DELETE', p),
  async upload(file) {
    if (!file.type.startsWith('image/')) throw new Error('Please choose a photo.');
    const blob = await shrink(file);
    if (isMock) return new Promise((ok) => { const r = new FileReader(); r.onload = () => ok({ url: r.result }); r.readAsDataURL(blob); });
    const f = new FormData(); f.append('file', blob, 'photo.jpg');
    return request('POST', '/uploads', f);
  },
};
