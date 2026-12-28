export const EP = {
  login: '/api/auth/login', register: '/api/auth/register', google: '/api/auth/google', me: '/api/auth/me', logout: '/api/auth/logout',
  stats: '/api/public/stats', plans: '/api/billing/plans', checkout: '/api/billing/checkout', verify: '/api/billing/verify',
  dashboard: '/api/dashboard', materials: '/api/materials', lyrics: '/api/lyrics', generate: '/api/songs', job: '/api/songs/jobs/:id',
  quizzes: '/api/quizzes', submit: '/api/quizzes/:id/submit', admin: '/api/admin',
};
// Anything that changes data shows the loader. `busy` overrides the message, or turns it off with false.
let waiting = 0;
const message = (path: string) => [['/auth/register', 'Creating your account'], ['/auth/login', 'Logging you in'], ['/auth/google', 'Signing you in'], ['/auth/logout', 'Logging you out'], ['/materials', 'Reading your notes'], ['/lyrics', 'Writing your lyrics'], ['/submit', 'Marking your answers'], ['/quizzes', 'Building your quiz'], ['/checkout', 'Opening payment'], ['/api/songs', 'Working on your song']].find(([k]) => path.includes(k))?.[1] ?? 'Please wait';
const announce = (text: string) => dispatchEvent(new CustomEvent('busy', { detail: text }));

export async function api<T = any>(path: string, init: RequestInit & { busy?: string | false } = {}): Promise<T> {
  const { busy, ...options } = init;
  // Play tracking runs in the background, so it never blocks the screen.
  const text = busy ?? (options.method && options.method !== 'GET' && !path.endsWith('/play') ? message(path) : false);
  if (text) { waiting++; announce(text); }
  try {
    const r = await fetch(path, { credentials: 'include', ...options, headers: typeof options.body === 'string' ? { 'Content-Type': 'application/json' } : undefined }).catch(() => null);
    const d = await r?.json().catch(() => null);
    if (!r?.ok || d === null) throw new Error(d?.message || 'The server is not available yet. Please try again later.');
    return d;
  } finally {
    if (text && --waiting === 0) announce('');
  }
}
export const send = (path: string, body: unknown, method = 'POST') => api(path, { method, body: JSON.stringify(body) });
