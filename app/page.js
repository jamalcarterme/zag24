'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { CalendarDays, Check, ChefHat, ShoppingBag, SlidersHorizontal, Utensils, Wallet, Bell, Repeat } from 'lucide-react';
import { SiteHeader, SiteFooter } from '@/components/Site';
import Backdrop from '@/components/Backdrop';
import { Logo } from '@/components/ui';

const wrap = 'mx-auto max-w-6xl px-5 py-16';
const title = 'mb-8 max-w-xl text-3xl md:text-4xl';
const week = [['Mon', 'Jollof rice and chicken', '₦2,500'], ['Tue', 'Beans and plantain', '₦1,500'], ['Wed', 'Egusi and pounded yam', '₦3,000']];

function Phone() {
  const [screen, setScreen] = useState(0);
  useEffect(() => { const t = setInterval(() => setScreen((s) => 1 - s), 5000); return () => clearInterval(t); }, []);
  return (
    <div role="img" aria-label="Preview of the Zag24 app showing a meal plan and pricing" className="mx-auto w-72 rounded-[2.75rem] border-[10px] border-[#3d1a63] bg-cream shadow-2xl shadow-black/50">
      <div className="mx-auto h-5 w-28 rounded-b-2xl bg-plum" />
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between"><Logo className="h-8" /><span className="grid h-8 w-8 place-items-center rounded-full bg-zest text-xs font-bold">You</span></div>
        <div className="min-h-[26rem]"><AnimatePresence mode="wait">
          {screen === 0 ? (
            <motion.div key="plan" exit={{ opacity: 0, x: -30 }} className="space-y-3">
              <p className="font-brand text-lg font-semibold">Your meal plan</p>
              <div className="flex gap-1 text-xs">{['Daily', 'Weekly', 'Monthly', 'Custom'].map((p) => <span key={p} className={`rounded-full px-2.5 py-1 ${p === 'Weekly' ? 'bg-plum text-white' : 'bg-white'}`}>{p}</span>)}</div>
              {week.map(([d, name, price], i) => (
                <motion.div key={d} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.2 }} className="flex items-center gap-2 rounded-2xl bg-white p-2.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-plum font-brand text-xs text-zest">{d}</span>
                  <span className="text-xs"><b className="block">{name}</b>{price}</span></motion.div>))}
              <div className="rounded-2xl bg-plum p-3 text-white"><div className="flex justify-between text-xs"><span>3 meals</span><b>₦7,000</b></div>
                <div className="my-2 h-1.5 rounded-full bg-white/20"><motion.div initial={{ width: 0 }} animate={{ width: '70%' }} transition={{ delay: 0.9, duration: 0.8 }} className="h-full rounded-full bg-zest" /></div>
                <p className="text-xs">₦3,000 left of your ₦10,000 budget</p></div>
              <div className="rounded-full bg-zest py-2.5 text-center text-sm font-semibold text-white">Subscribe</div>
            </motion.div>
          ) : (
            <motion.div key="pricing" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-3">
              <p className="font-brand text-lg font-semibold">Pricing</p><p className="text-xs">Example: one ₦2,500 meal a day</p>
              {[['Daily', '1 day', '₦2,500', '12%'], ['Weekly', '7 days', '₦17,500', '35%'], ['Monthly', '30 days', '₦75,000', '100%']].map(([n, d, t, w], i) => (
                <motion.div key={n} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.15 }} className="rounded-2xl bg-white p-3">
                  <div className="flex justify-between text-xs"><b>{n}</b><span>{d}</span></div><p className="font-brand text-xl font-semibold">{t}</p>
                  <div className="mt-1 h-1.5 rounded-full bg-cream"><motion.div initial={{ width: 0 }} animate={{ width: w }} transition={{ delay: 0.5 + i * 0.15, duration: 0.7 }} className="h-full rounded-full bg-zest" /></div></motion.div>))}
              <div className="rounded-2xl bg-plum p-3 text-xs text-white">Pick only the days you want. One transfer, verified by an admin.</div>
              <div className="rounded-full bg-zest py-2.5 text-center text-sm font-semibold text-white">See full pricing</div>
            </motion.div>)}
        </AnimatePresence></div>
        <div className="flex justify-between border-t border-plum/10 pt-2 text-[10px]">{['Browse', 'Meal plan', 'Pricing', 'Orders'].map((n, i) => <span key={n} className={(i === 1 && screen === 0) || (i === 2 && screen === 1) ? 'font-bold text-zest' : ''}>{n}</span>)}</div>
      </div>
    </div>
  );
}

const Reveal = ({ children, className, delay = 0 }) => <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, delay }} className={className}>{children}</motion.div>;
const Head = ({ eyebrow, title, light }) => <Reveal className="mx-auto mb-12 max-w-2xl text-center"><p className="mb-3 text-sm font-semibold text-zest">{eyebrow}</p><h2 className={`text-3xl leading-tight md:text-5xl ${light ? 'text-white' : ''}`}>{title}</h2></Reveal>;
const Icon = ({ I }) => <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-zag-grad text-white shadow-glow"><I className="h-5 w-5" /></span>;
const card = 'h-full rounded-2xl border border-black/[0.06] bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-lift';
const faqs = [['How do I pay?', 'Transfer to the Zag24 Moniepoint account shown at checkout, then submit your transfer reference.'], ['When does my plan start?', 'After an admin verifies your payment, your meals are scheduled for the dates you chose.'], ['Can I skip some days?', 'Yes. Leave any date empty and you only pay for the meals you pick.'], ['Who prepares the food?', 'Kitchens that have applied and been approved by Zag24.']];

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader />
      <section className="dark-surface relative overflow-hidden"><div className="noise-grid pointer-events-none absolute inset-0" /><Backdrop />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:py-28">
          <div><p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-white/80 ring-1 ring-white/15"><span className="h-1.5 w-1.5 rounded-full bg-zest" />A full food subscription: plan, pay once, eat</p>
            <h1 className="text-4xl leading-[1.1] text-white md:text-6xl">Your food subscription, <span className="text-grad">planned your way.</span></h1>
            <p className="my-6 max-w-md text-white/70">Choose the food you want, pick your days, and pay once. Order as many meals as you like, every day. Weekly, monthly and multiple meals cost less.</p>
            <div className="flex flex-wrap gap-3"><Link href="/register" className="cta">Start my subscription</Link><Link href="/register?role=vendor" className="ghost-dark">Open your online kitchen</Link></div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">{['Pay once', 'Any number of meals', 'Buy more, pay less'].map((t) => <li key={t} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-zest-light" />{t}</li>)}</ul></div>
          <Phone />
        </div></section>

      <section id="how" className="scroll-mt-16 bg-white py-24"><div className="mx-auto max-w-6xl px-5"><Head eyebrow="How it works" title="From plan to plate in three steps" />
        <div className="grid gap-5 md:grid-cols-3">{[[CalendarDays, 'Plan', 'Pick the meals you want and the days you want them.'], [Wallet, 'Subscribe', 'Pay once for a day, a week or a month. Buy more, pay less.'], [Utensils, 'Enjoy', 'Your food is delivered at the time you choose.']].map(([I, h, p], i) =>
          <Reveal key={h} delay={i * 0.1}><div className={card}><Icon I={I} /><h3 className="text-xl">{i + 1}. {h}</h3><p className="mt-2 text-sm leading-relaxed text-neutral-600">{p}</p></div></Reveal>)}</div></div></section>

      <section className="bg-[#F4F5F8] py-24"><div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-2">
        <Reveal><p className="mb-3 text-sm font-semibold text-zest">Order as much as you want</p><h2 className="text-3xl leading-tight md:text-5xl">The more you buy, the less each meal costs</h2><p className="mt-5 max-w-md text-neutral-600">Zag24 is a full food subscription. Want 1 meal a day? Or 3, 4 or 5? You decide. Buy for a week or a month, or buy many meals at once, and the price per meal goes down. Kitchens set their own discounts, and you see the reduced price before you pay.</p></Reveal>
        <Reveal delay={0.1}><div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-lift"><p className="mb-4 text-sm font-semibold">Example: Jollof rice, ₦1,500 a plate</p>{[['1 to 4 meals', '₦1,500 each', null], ['5 to 9 meals', '₦1,455 each', '3% off'], ['10 to 19 meals', '₦1,425 each', '5% off'], ['20 or more', '₦1,380 each', '8% off']].map(([a, b, c]) => <div key={a} className="flex items-center justify-between border-t border-black/[0.06] py-3 text-sm"><span>{a}</span><span className="flex items-center gap-2"><b>{b}</b>{c && <span className="rounded-full bg-[#C9A24B]/15 px-2.5 py-0.5 text-xs font-semibold text-[#7A5C14]">{c}</span>}</span></div>)}<p className="mt-3 text-xs text-neutral-500">Sample prices. Each kitchen sets its own.</p></div></Reveal></div></section>

      <section id="plans" className="scroll-mt-16 bg-[#F4F5F8] py-24"><div className="mx-auto max-w-6xl px-5"><Head eyebrow="Meal plans" title="Choose how far ahead you plan" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[['Daily', '1 day', 'One day sorted, for busy lecture days.'], ['Weekly', '7 days', 'Seven days of meals in one transfer.'], ['Monthly', '30 days', 'Thirty days planned around your allowance.'], ['Custom', 'Up to 62 days', 'Your own dates, such as exam period.']].map(([h, d, p], i) =>
          <Reveal key={h} delay={i * 0.08}><Link href="/register" className={`${card} block`}><p className="text-xs font-semibold text-zest">{d}</p><h3 className="mt-1 text-2xl">{h}</h3><p className="mt-2 text-sm text-neutral-600">{p}</p></Link></Reveal>)}</div>
        <p className="mt-8 text-center"><Link href="/pricing" className="ghost">Estimate your plan</Link></p></div></section>

      <section className="dark-surface py-24"><div className="mx-auto max-w-6xl px-5"><Head light eyebrow="Built for everyone" title="Everything you need to eat well on a budget" />
        <div className="grid gap-5 sm:grid-cols-2">{[[Wallet, 'See your budget as you plan', 'The total updates with every meal you add, so you always know what is left.'], [SlidersHorizontal, 'Eat your way', 'Save your diet, allergies and pepper level once.'], [ShoppingBag, 'Order just once', 'No plan needed when you only want a single meal.'], [Bell, 'Stay updated', 'Payment and order updates appear in your notifications.']].map(([I, h, p], i) =>
          <Reveal key={h} delay={i * 0.08}><div className="h-full rounded-2xl bg-white/5 p-7 ring-1 ring-white/10"><Icon I={I} /><h3 className="text-xl text-white">{h}</h3><p className="mt-2 text-sm text-white/65">{p}</p></div></Reveal>)}</div></div></section>

      <section id="kitchens" className="scroll-mt-16 bg-white py-24"><div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-2">
        <Reveal><p className="mb-3 text-sm font-semibold text-zest">For kitchens</p><h2 className="text-3xl leading-tight md:text-5xl">Sell your food online</h2><p className="my-5 max-w-md text-neutral-600">Open your online kitchen, add your food and prices, set your own discounts, and receive orders. Photos are optional.</p><Link href="/register?role=vendor" className="btn">Open your online kitchen</Link></Reveal>
        <Reveal delay={0.1}><div className="overflow-hidden rounded-2xl border border-black/[0.06] shadow-lift"><div className="flex items-center gap-2 bg-plum-950 px-4 py-3 text-sm text-white"><ChefHat className="h-4 w-4 text-zest-light" />Kitchen dashboard <span className="ml-auto text-xs text-white/50">sample</span></div>
          <div className="app-bg space-y-2 p-4"><div className="grid grid-cols-2 gap-2">{[['Open orders', '3'], ['Delivered', '12']].map(([k, v]) => <div key={k} className="rounded-xl bg-white p-3 shadow-card"><p className="text-xs text-neutral-500">{k}</p><p className="text-2xl font-semibold">{v}</p></div>)}</div>
            {[['Jollof rice and chicken', 'Preparing'], ['Beans and plantain', 'Out for delivery'], ['Egusi and pounded yam', 'Delivered']].map(([n, s]) => <div key={n} className="flex items-center justify-between rounded-xl bg-white p-3 text-sm shadow-card"><span>{n}</span><span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs text-amber-800">{s}</span></div>)}</div></div></Reveal></div></section>

      <section id="faq" className="scroll-mt-16 bg-[#F4F5F8] py-24"><div className="mx-auto max-w-3xl px-5"><Head eyebrow="Questions" title="Good to know" />
        <div className="space-y-3">{faqs.map(([q, a]) => <details key={q} className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-card"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-sm text-neutral-600">{a}</p></details>)}</div></div></section>

      <section className="bg-white px-5 py-20"><Reveal><div className="dark-surface mx-auto max-w-5xl rounded-3xl p-10 text-center text-white md:p-16"><h2 className="mx-auto max-w-xl text-3xl leading-tight md:text-5xl">Plan. Order. <span className="text-grad">Enjoy.</span></h2><p className="mx-auto my-4 max-w-md text-white/70">Start with next week’s meals in about two minutes.</p><Link href="/register" className="cta">Create your account</Link></div></Reveal></section>
      <SiteFooter />
    </MotionConfig>
  );
}
