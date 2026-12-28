'use client';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { useState } from 'react';
import { Reveal } from './Motion';
const G: Record<string, string[]> = {
  Afrobeats: ['Demand goes up when the price comes down', 'Supply rises when the price goes up', 'Where the two lines meet, that is our town'],
  'Hip hop': ['Price drop, watch the buyers flock', 'Price climb, sellers add more stock', 'Curves cross, equilibrium on lock'],
  Gospel: ['When prices fall, the people buy', 'When prices rise, the sellers supply', 'And balance comes where both lines lie'],
};
export function Studio() {
  const [g, set] = useState('Afrobeats');
  return (<section className="bg-canvas py-12 sm:py-20 text-indigo"><div className="wrap grid items-center gap-10 md:grid-cols-2">
    <Reveal><h2 className="display text-[1.75rem] sm:text-4xl md:text-6xl">Pick the sound that helps you remember</h2><p className="my-5 text-mute">Tap a genre to see an example of one economics note written three ways.</p>
      <div className="flex flex-wrap gap-2">{Object.keys(G).map(k => <button key={k} aria-pressed={g === k} onClick={() => set(k)} className={`rounded-full px-5 py-2 font-bold ${g === k ? 'bg-brand text-white' : 'border bg-white'}`}>{k}</button>)}</div></Reveal>
    <div className="relative"><div className="relative min-h-72 rounded-3xl border bg-white p-8"><MotionConfig reducedMotion="user"><AnimatePresence mode="wait"><motion.div key={g} className="space-y-4 text-2xl font-extrabold">{G[g].map((l, i) => <motion.p key={l} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.2 }}>{l}</motion.p>)}</motion.div></AnimatePresence></MotionConfig></div></div>
  </div></section>);
}
