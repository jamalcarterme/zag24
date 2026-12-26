'use client';
import { motion } from 'framer-motion';

const rice = Array.from({ length: 110 }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / 110), a = i * 2.39996;
  return [148 + Math.cos(a) * r * 70, 196 - (1 - r * r) * 30 + Math.sin(a) * r * 26, (i * 47) % 180];
});
const Leg = ({ t }) => (
  <g transform={t}>
    <path d="M22 4 L52 18" stroke="#F6E7C8" strokeWidth="11" strokeLinecap="round" />
    <circle cx="55" cy="16" r="6" fill="#F6E7C8" /><circle cx="51" cy="23" r="6" fill="#F6E7C8" />
    <path d="M-34 -6C-30-30 8-30 22-6 34 10 30 18 14 18-10 24-38 16-34-6Z" fill="#B5561C" />
    <path d="M-24-12C-10-24 8-20 16-8" stroke="#F0A04B" strokeWidth="5" fill="none" strokeLinecap="round" />
  </g>
);

/* A covered plate of jollof rice and chicken. The cover lifts after `delay` seconds. */
export default function FoodPlate({ delay = 0.4, className }) {
  return (
    <svg viewBox="0 0 320 280" className={className} aria-hidden="true">
      <ellipse cx="160" cy="220" rx="150" ry="42" fill="#FBFAF7" />
      <ellipse cx="160" cy="216" rx="118" ry="30" fill="#E9E3D6" />
      <ellipse cx="150" cy="200" rx="78" ry="30" fill="#D9541E" />
      {rice.map(([x, y, a], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="2.2" transform={`rotate(${a} ${x} ${y})`} fill={i % 3 ? '#F28C28' : '#FFB347'} />)}
      {[[105, 196], [140, 172], [170, 208], [128, 208]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.5" fill="#3F8F3A" />)}
      <Leg t="translate(205 196) rotate(-8)" /><Leg t="translate(188 216) rotate(14) scale(.85)" />
      {[110, 160, 210].map((x, i) => (
        <motion.path key={x} d={`M${x} 150c-18-22 18-34 0-58s14-34 0-48`} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: [0, 0.55, 0], y: -24 }} transition={{ delay: delay + 0.6 + i * 0.3, duration: 2.6, repeat: Infinity }} />))}
      <motion.g initial={{ y: 0, x: 0, rotate: 0, opacity: 1 }} animate={{ y: -130, x: 40, rotate: 18, opacity: 0 }} transition={{ delay, duration: 1.4, ease: [0.6, 0, 0.2, 1] }}>
        <path d="M46 214C46 90 274 90 274 214Q160 250 46 214Z" fill="#C9CDD6" />
        <path d="M76 190C84 140 118 122 150 118" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" />
        <circle cx="160" cy="116" r="14" fill="#C9A24B" />
      </motion.g>
    </svg>
  );
}
