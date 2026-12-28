'use client';
import Link from 'next/link';
import { useGet, State, Table } from '@/components/Data';
import { EP } from '@/lib/api';
export default function Dashboard() {
  const { data: d, error } = useGet(EP.dashboard);
  return (<><h1 className="mb-4 text-3xl font-extrabold">Welcome back{d?.name ? `, ${d.name}` : ''}</h1><Link href="/generate" className="btn mb-6">Make a song</Link><State data={d} error={error} />
    {d && <><div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3">{[['Free song', d.freeAvailable ? 'Available' : 'Used'], ['Credits', d.credits], ['Plan', d.plan ?? 'Free']].map(([k, v]) => <div key={k} className="card"><p className="text-mute">{k}</p><b className="text-2xl">{v}</b></div>)}</div>
      {[['Recently played', d.recentlyPlayed], ['Recommended for you', d.recommended], ['Recent materials', d.materials], ['Courses', d.courses], ['Quiz performance', d.quizResults]].map(([t, r]) => <section key={t} className="mb-6"><h2 className="mb-2 text-xl font-bold">{t}</h2><Table rows={r ?? []} onPlay /></section>)}</>}</>);
}
