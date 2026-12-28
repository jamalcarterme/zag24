import { SITE } from '@/lib/site';
export default function sitemap() { return ['', '/features', '/how-it-works', '/pricing', '/about', '/terms', '/privacy'].map(p => ({ url: SITE + p })); }
