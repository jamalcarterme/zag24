'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LAND } from '@/lib/land';

const RAD = Math.PI / 180;
const CITIES = [['Benin City', 6.34, 5.63], ['London', 51.5, -0.1], ['Istanbul', 41, 29], ['Moscow', 55.8, 37.6], ['Cairo', 30, 31.2], ['Nairobi', -1.3, 36.8], ['Johannesburg', -26.2, 28], ['Dubai', 25.2, 55.3], ['Mumbai', 19, 72.8], ['Singapore', 1.3, 103.8], ['Tokyo', 35.7, 139.7], ['Sydney', -33.9, 151.2], ['New York', 40.7, -74], ['Los Angeles', 34, -118.2], ['Mexico City', 19.4, -99.1], ['Sao Paulo', -23.5, -46.6], ['Toronto', 43.7, -79.4], ['Jakarta', -6.2, 106.8]];
const ROUTES = [[12, 1], [1, 7], [7, 9], [9, 10], [10, 13], [13, 12], [15, 0], [0, 4], [4, 2], [2, 3], [5, 8], [8, 9], [9, 11], [14, 15], [16, 1], [6, 5], [0, 12], [3, 10], [17, 11], [15, 6]];
const STORY = ['Plan your meals', 'Subscribe once', 'Kitchens cook', 'Delivered at your chosen time', 'Enjoy'];
const vec = (lat, lon) => { const p = lat * RAD, l = lon * RAD; return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)]; };

function Story() {
  const [i, setI] = useState(0);
  useEffect(() => { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const id = setInterval(() => setI((n) => (n + 1) % STORY.length), 3200); return () => clearInterval(id); }, []);
  return (
    <div className="absolute bottom-5 right-5 md:bottom-8" style={{ left: 'max(1.25rem, calc((100vw - 72rem) / 2 + 1.25rem))' }}>
      <div className="flex items-center gap-1.5">{STORY.map((_, n) => <span key={n} className={`h-0.5 w-8 rounded-full transition-all duration-500 ${n <= i ? 'bg-[#C9A24B]' : 'bg-white/20'}`} />)}</div>
      <div className="relative mt-2 h-5 overflow-hidden"><AnimatePresence mode="wait"><motion.p key={i} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.4 }} className="text-xs font-medium tracking-wide text-white/70"><span className="mr-2 text-[#C9A24B]">0{i + 1}</span>{STORY[i]}</motion.p></AnimatePresence></div>
    </div>
  );
}

export default function GlobeBackdrop({ story }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, visible = true; const t0 = performance.now();
    const land = new Float32Array((LAND.length / 2) * 3);
    for (let i = 0; i < LAND.length; i += 2) land.set(vec(LAND[i], LAND[i + 1]), (i / 2) * 3);
    const stars = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.1 + 0.2, p: Math.random() * 6.28, s: Math.random() * 0.8 + 0.2 }));
    const cities = CITIES.map(([n, la, lo]) => ({ n, v: vec(la, lo) }));
    const resize = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (reduce) draw(0); };
    const draw = (now) => {
      const t = reduce ? 0 : (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      const wide = w > 768, R = wide ? Math.min(w * 0.36, h * 0.66) : w * 0.78, cx = wide ? w * 0.68 : w * 0.5, cy = wide ? h * 0.52 : h * 0.8;
      const lam = (-35 + t * 4) * RAD, phi = 20 * RAD, cl = Math.cos(lam), sl = Math.sin(lam), cp = Math.cos(phi), sp = Math.sin(phi);
      const rot = (v) => { const x = v[0] * cl - v[2] * sl, z1 = v[0] * sl + v[2] * cl; return [x, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp]; };
      // stars
      for (const s of stars) { ctx.globalAlpha = 0.2 + 0.4 * Math.sin(t * s.s + s.p) ** 2; ctx.fillStyle = '#DCE6FF'; ctx.fillRect(((s.x + t * 0.003 * s.s) % 1) * w, s.y * h, s.r, s.r); }
      ctx.globalAlpha = 1;
      // atmosphere and sphere body
      let g = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.4); g.addColorStop(0, 'rgba(47,91,234,.32)'); g.addColorStop(1, 'rgba(47,91,234,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R); g.addColorStop(0, 'rgba(40,62,130,.6)'); g.addColorStop(1, 'rgba(9,12,26,.9)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = 'rgba(150,180,255,.4)'; ctx.lineWidth = 1; ctx.stroke();
      // land dots
      const u = Math.max(0.75, R / 400);
      for (let i = 0; i < land.length; i += 3) {
        const X = land[i], Y = land[i + 1], Z = land[i + 2], x = X * cl - Z * sl, z1 = X * sl + Z * cl, y = Y * cp - z1 * sp, z = Y * sp + z1 * cp;
        if (z <= 0) continue;
        ctx.globalAlpha = 0.12 + 0.8 * z; ctx.fillStyle = z > 0.8 ? '#EEF3FF' : '#9FB6F7';
        const r = u * (0.55 + 0.7 * z); ctx.fillRect(cx + R * x - r, cy - R * y - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
      // connections between cities all over the world, with moving light
      ROUTES.forEach(([ai, bi], k) => {
        const a = cities[ai].v, b = cities[bi].v, om = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), so = Math.sin(om);
        const at = (s) => { const f1 = Math.sin((1 - s) * om) / so, f2 = Math.sin(s * om) / so, lift = 1 + 0.28 * Math.sin(Math.PI * s) * (om / Math.PI); const p = rot([(a[0] * f1 + b[0] * f2) * lift, (a[1] * f1 + b[1] * f2) * lift, (a[2] * f1 + b[2] * f2) * lift]); return [cx + R * p[0], cy - R * p[1], p[2]]; };
        ctx.strokeStyle = 'rgba(201,162,75,.14)'; ctx.lineWidth = 1; ctx.beginPath(); let pen = false;
        for (let i = 0; i <= 40; i++) { const q = at(i / 40); if (q[2] > -0.02) { pen ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); pen = true; } else pen = false; }
        ctx.stroke();
        const head = ((t + k * 1.3) % 9) / 9;
        for (let i = 0; i < 14; i++) { const s1 = Math.max(0, head - 0.2 * (i / 14)), s2 = Math.max(0, head - 0.2 * ((i + 1) / 14)), p1 = at(s1), p2 = at(s2); if (p1[2] < 0 || p2[2] < 0) continue; ctx.strokeStyle = `rgba(233,208,140,${0.95 * (1 - i / 14)})`; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); }
        const hp = at(head); if (hp[2] > 0) { ctx.fillStyle = 'rgba(255,236,180,.95)'; ctx.beginPath(); ctx.arc(hp[0], hp[1], 2.2, 0, 6.2832); ctx.fill(); }
      });
      // city nodes with pulses
      cities.forEach((c, i) => {
        const p = rot(c.v); if (p[2] < 0.05) return; const x = cx + R * p[0], y = cy - R * p[1], big = false;
        const f = (t * 0.45 + i * 0.13) % 1; ctx.strokeStyle = `rgba(201,162,75,${(1 - f) * 0.55})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, (big ? 4 : 2.5) + f * (big ? 22 : 12), 0, 6.2832); ctx.stroke();
        ctx.fillStyle = '#E9D08C'; ctx.beginPath(); ctx.arc(x, y, big ? 3.6 : 2.2, 0, 6.2832); ctx.fill();
      });
    };
    const tick = (now) => { raf = requestAnimationFrame(tick); if (visible && !document.hidden) draw(now); };
    resize(); window.addEventListener('resize', resize);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(cv);
    if (!reduce) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); io.disconnect(); };
  }, []);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0D0F14]/80 via-[#0D0F14]/30 to-transparent md:bg-gradient-to-r md:from-[#0D0F14]/85 md:via-[#0D0F14]/35 md:to-transparent" />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(13,15,20,.6) 100%)' }} />
      <div className="absolute inset-x-0 bottom-0 h-px bg-[#CDD2DC]/30" />
      {story && <Story />}
    </div>
  );
}
