'use client';
import { useEffect, useState } from 'react';
import { send } from '@/lib/api';
export default function Player() {
  const [s, set] = useState<any>();
  useEffect(() => { const h = (e: any) => { set(e.detail); send(`/api/songs/${e.detail.id}/play`, {}).catch(() => {}); }; addEventListener('play', h); return () => removeEventListener('play', h); }, []);
  if (!s) return null;
  return <div className="flex flex-wrap items-center gap-3 sticky top-0 z-10 mb-4 rounded-xl border bg-white p-3 shadow"><b>{s.title}</b><span className="text-mute">{s.course}</span><audio key={s.audioUrl} src={s.audioUrl} controls autoPlay className="min-w-0 flex-1" />{s.lyrics && <details><summary>Lyrics</summary><p className="max-h-40 overflow-auto whitespace-pre-line">{s.lyrics}</p></details>}<a href={s.audioUrl} download className="font-bold text-brand">Download</a></div>;
}
