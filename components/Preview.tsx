'use client';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Check, FileText, Home, Library, Pause, Search, SkipBack, SkipForward } from 'lucide-react';
const row = 'flex items-center gap-3 rounded-lg bg-canvas p-3';
const SCREENS: [string, React.ReactNode][] = [
  ['Your materials', ['Cell Biology notes.pdf', 'Microeconomics ch. 3.docx', 'Circuit theory pages.jpg'].map(n => <div key={n} className={row}><FileText className="h-5 w-5 text-brand" />{n}</div>)],
  ['Now playing lyrics', <div key="l" className="space-y-2 text-lg font-extrabold"><p className="text-ink/40">Glucose comes in, the work begins</p><p>Mitochondria, powering the cell</p><p className="text-ink/40">Making ATP so it all runs well</p></div>],
  ['Quick quiz', [<p key="q" className="font-bold">What do mitochondria produce?</p>, ...['ATP', 'Starch', 'DNA'].map((o, i) => <div key={o} className={`${row} ${i ? '' : 'ring-2 ring-brand'}`}>{o}{!i && <Check className="ml-auto h-4 w-4 text-brand" />}</div>)]],
];
export default function Preview() {
  const [i, set] = useState(0);
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = setInterval(() => set(n => (n + 1) % 3), 3800); return () => clearInterval(t); }, []);
  return (<MotionConfig reducedMotion="user"><div role="img" aria-label="Example preview of the UNIFY MLP player" className="overflow-hidden rounded-2xl border border-neutral-200 bg-white text-sm text-ink shadow-xl shadow-indigo/10">
    <div className="flex">
      <div className="hidden w-32 flex-col gap-4 bg-canvas p-4 font-semibold text-mute sm:flex">{([[Home, 'Home'], [Search, 'Discover'], [Library, 'Library']] as const).map(([I, t]) => <span key={t} className="flex gap-2"><I className="h-4 w-4" />{t}</span>)}</div>
      <div className="h-64 flex-1 bg-white p-4"><AnimatePresence mode="wait"><motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} className="space-y-2"><p className="text-xl font-black">{SCREENS[i][0]}</p>{SCREENS[i][1]}</motion.div></AnimatePresence></div>
    </div>
    <div className="flex items-center gap-3 p-3"><img src="/mark.png" alt="" className="h-11 w-11 rounded bg-white object-contain p-1" /><div className="min-w-0 flex-1"><p className="truncate font-bold">Powerhouse of the Cell</p><div className="mt-1 h-1 rounded bg-ink/10"><motion.div className="h-1 rounded bg-brand" animate={{ width: ['10%', '90%'] }} transition={{ duration: 12, repeat: Infinity }} /></div></div><SkipBack className="h-4 w-4" /><span className="rounded-full bg-brand p-2 text-white"><Pause className="h-4 w-4" /></span><SkipForward className="h-4 w-4" /></div>
  </div></MotionConfig>);
}
