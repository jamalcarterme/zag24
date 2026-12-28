'use client';
import { useEffect, useRef, useState } from 'react';
import Loader from '@/components/Loader';
import { useGet } from '@/components/Data';
import { api, send, EP } from '@/lib/api';

// The music service reports no progress, so this is an estimate from the time passed. It stops at 95% until the song is ready.
function Progress({ since }: { since: number }) {
  const [now, set] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => set(Date.now()), 1000); return () => clearInterval(t); }, []);
  const pct = Math.round(95 * (1 - Math.exp(-Math.max(now - since, 0) / 90000)));
  return (<><Loader text={`Making your song: about ${pct}%`} />
    <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-3 overflow-hidden rounded-full bg-neutral-200"><div className="h-full rounded-full bg-brand transition-all duration-1000" style={{ width: `${pct}%` }} /></div></>);
}

function Done({ song }: { song: any }) {
  const audio = useRef<HTMLAudioElement>(null); const [playing, setP] = useState(false); const [msg, setMsg] = useState(''); const [name, setName] = useState('');
  const lists = useGet('/api/playlists');
  const fail = (e: any) => setMsg(e.message);
  const add = (id: string) => send(`/api/playlists/${id}/songs`, { songId: song.id }).then(() => setMsg('Saved to your playlist')).catch(fail);
  const create = () => send('/api/playlists', { name }).then(() => api('/api/playlists')).then(d => add(d.items[0].id)).then(() => { setName(''); lists.load(); }).catch(fail);
  return (<div className="space-y-3">
    <p className="font-bold">Your song is ready (100%)</p>
    <audio ref={audio} src={song.audioUrl} controls className="w-full" onPlay={() => { setP(true); send(`/api/songs/${song.id}/play`, {}).catch(() => {}); }} onPause={() => setP(false)} />
    <div className="flex flex-wrap gap-2">
      <button className="btn" onClick={() => playing ? audio.current?.pause() : audio.current?.play()}>{playing ? 'Pause' : 'Play'}</button>
      <a className="ghost" href={song.audioUrl} download={`${song.title || 'song'}.mp3`}>Download</a></div>
    <p className="font-bold">Save to a playlist</p>
    {!!lists.data?.items?.length && <select className="field" aria-label="Choose a playlist" value="" onChange={e => add(e.target.value)}><option value="" disabled>Choose a playlist</option>{lists.data.items.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>}
    <div className="flex gap-2"><input className="field" placeholder="New playlist name" value={name} onChange={e => setName(e.target.value)} /><button className="btn shrink-0" disabled={!name.trim()} onClick={create}>Save</button></div>
    {msg && <p role="status">{msg}</p>}</div>);
}

export default function Generate() {
  const [materialId, setM] = useState(''); const [lyrics, setL] = useState(''); const [job, setJob] = useState<any>(); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [tick, setTick] = useState(0); const [open, setOpen] = useState(false); const [since, setSince] = useState(0);
  const running = job && !['completed', 'failed'].includes(job.status);
  useEffect(() => { if (!running) return; const t = setTimeout(() => api(EP.job.replace(':id', job.id)).then(j => { setJob(j); setErr(''); if (j.status === 'completed') setOpen(true); }).catch(e => setErr(e.message)).finally(() => setTick(n => n + 1)), 4000); return () => clearTimeout(t); }, [job?.id, running, tick]);
  const run = async (f: () => Promise<void>) => { setBusy(true); setErr(''); try { await f(); } catch (x: any) { setErr(x.message); } finally { setBusy(false); } };
  const writeLyrics = async (id: string) => { setL((await send(EP.lyrics, { materialId: id })).lyrics); setOpen(true); };
  const error = err && <p role="alert" className="text-red-700">{err}</p>;
  return (<div className="max-w-xl space-y-4 pb-24"><h1 className="text-3xl font-extrabold">Turn notes into a song</h1>
    <form className="space-y-3" onSubmit={e => { e.preventDefault(); const body = new FormData(e.currentTarget); setM(''); setL(''); setJob(undefined); run(async () => { const m = await api(EP.materials, { method: 'POST', body }); setM(m.id); await writeLyrics(m.id); }); }}>
      <input className="field" type="file" name="files" multiple required accept=".pdf,.docx,.txt,.jpg,.jpeg,.png" /><input className="field" name="course" placeholder="Course code, e.g. BIO 201" /><button className="btn" disabled={busy || running}>Upload and write lyrics</button></form>
    {materialId && !lyrics && !busy && <button className="btn" onClick={() => run(() => writeLyrics(materialId))}>Try writing lyrics again</button>}
    {lyrics && !open && <button className="btn" onClick={() => setOpen(true)}>{running ? 'See song progress' : job?.status === 'completed' ? 'Open your song' : 'Open lyrics'}</button>}
    {!open && error}
    {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-3" role="dialog" aria-modal="true" aria-label="Your song">
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col gap-3 overflow-y-auto rounded-2xl bg-white p-5">
        <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">{job?.status === 'completed' ? job.title : running ? 'Almost there' : 'Your lyrics'}</h2><button className="font-bold text-mute" onClick={() => setOpen(false)}>Close</button></div>
        {running ? <Progress since={since} /> : job?.status === 'completed' ? <Done key={job.id} song={job} /> :
          <form className="space-y-3" onSubmit={e => { e.preventDefault(); const o = Object.fromEntries(Array.from(new FormData(e.currentTarget).entries())); run(async () => { const j = await send(EP.generate, { ...o, materialId, lyrics }); setSince(Date.now()); setJob(j); }); }}>
            {job?.status === 'failed' && <p role="alert" className="text-red-700">The song failed. Your free song or credit was returned.</p>}
            <textarea maxLength={3000} className="field h-48" value={lyrics} onChange={e => setL(e.target.value)} aria-label="Lyrics" />
            <select className="field" name="genre">{['Afrobeats', 'Hip hop', 'Pop', 'Gospel', 'R&B'].map(g => <option key={g}>{g}</option>)}</select>
            <select className="field" name="duration"><option value="60">1 minute (free song or 1 credit)</option><option value="120">2 minutes (2 credits)</option></select>
            <button className="btn w-full" disabled={busy}>Generate song</button></form>}
        {error}
      </div></div>}
  </div>);
}
