export const EP = {
  login: '/api/auth/login', register: '/api/auth/register', google: '/api/auth/google', me: '/api/auth/me', logout: '/api/auth/logout',
  stats: '/api/public/stats', plans: '/api/billing/plans', checkout: '/api/billing/checkout', verify: '/api/billing/verify',
  dashboard: '/api/dashboard', materials: '/api/materials', lyrics: '/api/lyrics', generate: '/api/songs', job: '/api/songs/jobs/:id',
  quizzes: '/api/quizzes', submit: '/api/quizzes/:id/submit', admin: '/api/admin',
};
export async function api<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const r = await fetch(path, { credentials: 'include', ...init, headers: typeof init.body === 'string' ? { 'Content-Type': 'application/json' } : undefined }).catch(() => null);
  const d = await r?.json().catch(() => null);
  if (!r?.ok || d === null) throw new Error(d?.message || 'The server is not available yet. Please try again later.');
  return d;
}
export const send = (path: string, body: unknown, method = 'POST') => api(path, { method, body: JSON.stringify(body) });
