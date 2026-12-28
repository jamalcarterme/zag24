'use client';
import { useEffect, useState } from 'react';
import { api, send, EP } from '@/lib/api';
import Loader from '@/components/Loader';
const STEPS = ['uploading', 'analysing', 'extracting', 'writing_lyrics', 'generating_music', 'preparing', 'completed'];
export default function Generate() {
  const [materialId, setM] = useState(''); const [lyrics, setL] = useState(''); const [job, setJob] = useState<any>(); const [err, setErr] = useState(''); const [busy, setBusy] = useState(''); const [tick, setTick] = useState(0);
  const running = job && !['completed', 'failed'].includes(job.status);
  useEffect(() => { if (!running) return; const t = setTimeout(() => api(EP.job.replace(':id', job.id)).then(j => { setJob(j); setErr(''); }).catch(e => setErr(e.message)).finally(() => setTick(n => n + 1)), 4000); return () => clearTimeout(t); }, [job?.id, running, tick]);
  const run = async (label: string, f: () => Promise<void>) => { setBusy(label); setErr(''); try { await f(); } catch (x: any) { setErr(x.message); } finally { setBusy(''); } };
  const writeLyrics = async (id: string) => { setBusy('Writing your lyrics'); setL((await send(EP.lyrics, { materialId: id })).lyrics); };
  return (<div className="max-w-xl space-y-4 pb-24"><h1 className="text-3xl font-extrabold">Turn notes into a song</h1>
    <form className="space-y-3" onSubmit={e => { e.preventDefault(); const body = new FormData(e.currentTarget); setM(''); setL(''); setJob(undefined); run('Reading your notes', async () => { const m = await api(EP.materials, { method: 'POST', body }); setM(m.id); await writeLyrics(m.id); }); }}>
      <input className="field" type="file" name="files" multiple required accept=".pdf,.docx,.txt,.jpg,.jpeg,.png" /><input className="field" name="course" placeholder="Course code, e.g. BIO 201" /><button className="btn" disabled={!!busy}>Upload and write lyrics</button></form>
    {materialId && !lyrics && !busy && <button className="btn" onClick={() => run('Writing your lyrics', () => writeLyrics(materialId))}>Try writing lyrics again</button>}
    {lyrics && <form className="space-y-3" onSubmit={e => { e.preventDefault(); const o = Object.fromEntries(Array.from(new FormData(e.currentTarget).entries())); run('Starting your song', async () => setJob(await send(EP.generate, { ...o, materialId, lyrics }))); }}>
      <textarea maxLength={3000} className="field h-64" value={lyrics} onChange={e => setL(e.target.value)} aria-label="Lyrics" />
      <select className="field" name="genre">{['Afrobeats', 'Hip hop', 'Pop', 'Gospel', 'R&B'].map(g => <option key={g}>{g}</option>)}</select>
      <select className="field" name="duration"><option value="60">1 minute (free song or 1 credit)</option><option value="120">2 minutes (2 credits)</option></select>
      <button className="btn" disabled={!!busy || running}>Generate song</button></form>}
    {running && <Loader text="Making your song. This can take a few minutes." />}
    {job && <div className="card" aria-live="polite"><progress className="w-full accent-brand" max={STEPS.length} value={STEPS.indexOf(job.status) + 1} /><p>{job.status === 'failed' ? 'The song failed. Your free song or credit was returned.' : String(job.status).replace('_', ' ')}</p>{job.audioUrl && <audio controls src={job.audioUrl} className="w-full" />}</div>}
    {err && <p role="alert" className="text-red-700">{err}</p>}</div>);
}
