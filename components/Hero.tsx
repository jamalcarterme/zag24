'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const LINES = ['Mitochondria, powering the cell,', 'turning glucose, doing it well,', 'ATP, the energy we spend,', 'respiration, start to end.'].map(l => l.split(' '));
const TOTAL = LINES.flat().length;

export default function Hero() {
  const [n, setN] = useState(TOTAL);
  const [on, setOn] = useState(false);
  useEffect(() => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(0); setOn(true); } }, []);
  useEffect(() => {
    if (!on) return;
    if (n >= TOTAL) { setOn(false); return; }
    const t = setTimeout(() => setN(n + 1), 420); return () => clearTimeout(t);
  }, [on, n]);
  let i = 0;
  return (<header className="hero"><div className="wrap grid items-center gap-8 pb-10 pt-8 sm:gap-14 sm:pb-20 sm:pt-14 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
    <div>
      <h1 className="display text-indigo text-[clamp(2rem,8vw,5rem)] leading-[.95]">Turn your study materials into music.</h1>
      <p className="my-4 max-w-md text-base sm:my-7 sm:text-lg text-mute">Upload your lecture notes, get a song you can replay, then quiz yourself on it. Your first song is free.</p>
      <div className="flex flex-wrap gap-3"><Link href="/register" className="btn">Make your free song</Link><Link href="/how-it-works" className="ghost">See how it works</Link></div>
    </div>
    <div className="relative">
      <div className="paper mr-6 rounded-t-xl pb-16 pl-14 pr-5 pt-5 text-indigo">
        <p className="hand text-xl sm:text-[1.7rem]">BIO 101: Mitochondria produce ATP through cellular respiration.</p>
      </div>
      <div className="relative -mt-10 ml-6 rounded-2xl border bg-white p-4 sm:p-6 shadow-xl shadow-indigo/10">
        <div className="space-y-1.5 text-base font-extrabold leading-snug sm:text-2xl">{LINES.map((words, l) => <p key={l}>{words.map(w => { const lit = i++ < n; return <span key={w} className={lit ? 'text-brand' : 'text-ink/30'}>{w} </span>; })}</p>)}</div>
        <div className="mt-6 flex items-center gap-4">
          <button aria-label={on ? 'Pause lyrics' : 'Play lyrics'} onClick={() => { if (!on && n >= TOTAL) setN(0); setOn(!on); }} className="rounded-full bg-brand p-3 text-white">{on ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}</button>
          <div aria-hidden className="flex h-9 flex-1 items-end gap-[3px]">{Array.from({ length: 32 }, (_, k) => <span key={k} className={`flex-1 rounded-sm ${k / 32 < n / TOTAL ? 'bg-brand' : 'bg-ink/10'}`} style={{ height: `${30 + ((k * 37) % 70)}%` }} />)}</div>
        </div>
        <p className="mt-3 text-sm text-mute">Example lyrics, shown without audio</p>
      </div>
    </div>
  </div></header>);
}
