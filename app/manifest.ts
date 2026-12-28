export default function manifest() {
  return { name: 'UNIFY MLP', short_name: 'UNIFY', description: 'Turn lecture notes into study songs.', start_url: '/', display: 'standalone' as const, background_color: '#170B66', theme_color: '#170B66',
    icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' as const }] };
}
