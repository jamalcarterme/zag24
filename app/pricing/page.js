'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { animate, motion, MotionConfig } from 'framer-motion';
import { SiteHeader, SiteFooter } from '@/components/Site';
import { naira } from '@/components/ui';
import { SERVICE_FEE_PCT } from '@/lib/site';

const PERIODS = [['Daily', 1, 'One day sorted, for busy lecture days.'], ['Weekly', 7, 'Seven days of meals in one transfer.'], ['Monthly', 30, 'Thirty days planned around your allowance.'], ['Custom', 14, 'Your own dates, up to 62 days.']];

function Counter({ value }) {
  const [n, setN] = useState(value);
  useEffect(() => { const c = animate(n, value, { duration: 0.6, onUpdate: setN }); return () => c.stop(); }, [value]); // eslint-disable-line
  return <>{naira(Math.round(n))}</>;
}
const Reveal = ({ children, delay = 0, className }) => <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.6, delay }} className={className}>{children}</motion.div>;

export default function Pricing() {
  const [days, setDays] = useState(7), [perDay, setPerDay] = useState(1), [price, setPrice] = useState(2500);
  const meals = days * perDay, food = meals * price, fee = Math.round((food * SERVICE_FEE_PCT) / 100);
  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader />
      <main className="bg-[#F4F5F8]">
        <section className="dark-surface text-white"><div className="mx-auto max-w-6xl px-5 pb-16 pt-16"><motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="mb-3 text-sm font-semibold text-zest">Pricing</p><h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Pay for the <span className="text-grad">meals you choose.</span></h1>
          <p className="mt-5 max-w-xl text-white/70">Kitchens set their own meal prices. Pick a plan length, choose your meals and pay once by bank transfer.</p></motion.div></div></section>

        <section className="mx-auto grid max-w-6xl gap-4 px-5 py-8 sm:grid-cols-2 lg:grid-cols-4">{PERIODS.map(([h, d, p], i) => (
          <Reveal key={h} delay={i * 0.08}><motion.button whileHover={{ y: -6 }} onClick={() => setDays(d)} className={`h-full w-full rounded-2xl border border-black/[0.06] p-6 text-left shadow-card ${days === d ? 'bg-plum text-white' : 'bg-white'}`}>
            <h3 className="text-2xl">{h}</h3><p className={`mt-1 font-brand text-3xl ${days === d ? 'text-zest' : ''}`}>{d === 14 ? '2 weeks' : `${d} day${d > 1 ? 's' : ''}`}</p><p className="mt-3 text-sm">{p}</p></motion.button></Reveal>))}</section>

        <section className="mx-auto max-w-6xl px-5 py-12"><Reveal><div className="grid gap-8 rounded-[2rem] bg-plum bg-[radial-gradient(circle_at_90%_0%,#2F5BEA50,transparent_50%)] p-6 text-white md:grid-cols-2 md:p-12">
          <div className="space-y-6"><h2 className="text-3xl">Estimate your plan</h2>
            {[['Days', days, setDays, 1, 62, 1, (v) => v], ['Meals a day', perDay, setPerDay, 1, 3, 1, (v) => v], ['Average meal price', price, setPrice, 1000, 5000, 100, naira]].map(([l, v, set, min, max, step, f]) =>
              <label key={l} className="block text-sm"><span className="flex justify-between"><span>{l}</span><b>{f(v)}</b></span><input type="range" className="mt-2 w-full accent-[#2F5BEA]" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} /></label>)}</div>
          <div className="flex flex-col justify-center rounded-3xl bg-white p-6 text-plum"><p className="text-sm">{meals} meals at {naira(price)}</p>
            {fee > 0 && <p className="text-sm">Service fee ({SERVICE_FEE_PCT}%): {naira(fee)}</p>}
            <p className="my-2 font-brand text-5xl font-bold"><Counter value={food + fee} /></p><p className="mb-5 text-sm">One transfer, verified by an admin before your meals are scheduled. Estimate only: real prices come from the kitchens you choose.</p>
            <Link href="/register" className="cta text-center">Build this plan</Link></div></div></Reveal></section>

        <section className="mx-auto max-w-6xl px-5 py-12"><Reveal><h2 className="mb-8 text-3xl md:text-4xl">How you pay</h2></Reveal>
          <div className="grid gap-4 md:grid-cols-3">{[['Choose', 'Pick meals for each date and see your total.'], ['Transfer', 'Send the total to the Moniepoint account shown at checkout.'], ['Verified', 'Submit your reference. Once an admin verifies it, your plan goes live.']].map(([h, p], i) =>
            <Reveal key={h} delay={i * 0.1}><div className="h-full rounded-2xl border border-black/[0.06] bg-white p-7 shadow-card"><span className="font-brand text-5xl font-bold text-zest">0{i + 1}</span><h3 className="mt-3 text-xl">{h}</h3><p className="mt-1 text-sm">{p}</p></div></Reveal>)}</div></section>
      </main>
      <SiteFooter />
    </MotionConfig>
  );
}
