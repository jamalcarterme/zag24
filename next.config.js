const headers = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];
const backend = (process.env.API_URL || 'https://zag24-backend.onrender.com').replace(/\/+$/, '');

module.exports = { poweredByHeader: false, env: { NEXT_PUBLIC_API_URL: '/api', NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '158054116336-n14nvfmpql7g3qfldeon46flh6hcsop7.apps.googleusercontent.com' },
  async rewrites() { return [{ source: '/api/:path*', destination: `${backend}/:path*` }]; }, async headers() { return [{ source: '/:path*', headers }]; } };
