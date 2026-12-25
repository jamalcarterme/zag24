'use client';
import { motion } from 'framer-motion';
import { SiteHeader, SiteFooter } from './Site';
import { SITE } from '@/lib/site';

export default function Legal({ title, intro, sections }) {
  return (
    <>
      <SiteHeader />
      <section className="dark-surface"><div className="mx-auto max-w-3xl px-5 py-16 text-white"><motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl md:text-5xl">{title}</h1><p className="mt-2 text-sm text-white/60">Last updated: December 12, 2026</p><p className="mt-5 text-white/80">{intro}</p></motion.div></div></section>
      <main className="mx-auto max-w-3xl px-5 pb-16">
        {sections.map(([h, ...ps], i) => <motion.section key={h} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-10">
          <h2 className="text-2xl">{i + 1}. {h}</h2>{ps.map((p) => <p key={p} className="mt-3 leading-7 text-neutral-600">{p}</p>)}</motion.section>)}
        <p className="mt-12 rounded-2xl border border-black/[0.06] p-5 text-sm shadow-card">Questions? {SITE.contactEmail ? `Email ${SITE.contactEmail}.` : 'Reach us through the support channel on the Zag24 website.'}</p>
      </main>
      <SiteFooter />
    </>
  );
}
