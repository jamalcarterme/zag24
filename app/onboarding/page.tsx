'use client';
import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { FileUp, Headphones, ListChecks } from 'lucide-react';
import Google from '@/components/Google';
const S = [[FileUp, 'Bring your notes', 'PDF, DOCX, TXT or photos of your pages.'], [Headphones, 'Hear them as songs', 'Review the lyrics, pick a genre, then generate.'], [ListChecks, 'Test what stuck', 'Take a quiz built from the same material.']] as const;
export default function Onboarding() {
  const [i, set] = useState(0); const [Icon, title, text] = S[i];
  return (
    <main className="dark-hero grid-bg flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white text-center text-indigo shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-5"><img src="/mark.png" alt="UNIFY MLP" className="h-11" /><Link href="/register" className="text-sm font-bold text-indigo/60">Skip</Link></div>
        <MotionConfig reducedMotion="user"><AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="px-6 py-6">
            <div className="mx-auto mb-6 flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-br from-brand to-indigo text-gold shadow-xl shadow-brand/30"><Icon size={60} /></div>
            <h1 className="text-3xl font-black">{title}</h1><p className="mt-2 text-indigo/60">{text}</p>
          </motion.div>
        </AnimatePresence></MotionConfig>
        <div className="flex justify-center gap-2">{S.map((_, n) => <button key={n} aria-label={`Step ${n + 1}`} onClick={() => set(n)} className={`h-2 rounded-full transition-all ${n === i ? 'w-8 bg-brand' : 'w-2 bg-indigo/20'}`} />)}</div>
        <div className="space-y-3 p-6">
          {i < 2 ? <button className="w-full rounded-xl bg-brand py-3.5 font-bold text-white" onClick={() => set(i + 1)}>Next</button> : <Link className="block rounded-xl bg-brand py-3.5 font-bold text-white" href="/register">Sign up free</Link>}
          <Google mode="register" />
          <p className="text-sm">Already have an account? <Link href="/login" className="font-bold text-brand underline">Log in</Link></p>
        </div>
      </div>
    </main>
  );
}
