const headers = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];
const backend = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
const proxy = backend.startsWith('http');

module.exports = { poweredByHeader: false, env: { NEXT_PUBLIC_API_URL: proxy ? '/api' : backend },
  async rewrites() { return proxy ? [{ source: '/api/:path*', destination: `${backend}/:path*` }] : []; }, async headers() { return [{ source: '/:path*', headers }]; } };
