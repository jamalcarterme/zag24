'use client';
import { useState } from 'react';
import { useGet } from './Data';
import { api, send } from '@/lib/api';

export default function Songs({ rows, reload, onRemove }: { rows: any[]; reload: () => void; onRemove?: (id: string) => void }) {
  const playlists = useGet('/api/playlists'); const [msg, setMsg] = useState('');
  const run = (p: Promise<unknown>, done: string) => p.then(() => { setMsg(done); reload(); }).catch(e => setMsg(e.message));
  if (!rows.length) return <p className="card text-mute">No songs here yet.</p>;
  return (<div className="space-y-3">{msg && <p role="status">{msg}</p>}
    {rows.map(s => <div key={s.id} className="card space-y-2">
      <p className="font-bold">{s.title}</p>
      <p className="text-sm text-mute">{[s.course, s.genre, s.university, s.status && s.status !== 'completed' ? s.status.replace('_', ' ') : ''].filter(Boolean).join(' · ')}</p>
      <div className="flex flex-wrap items-center gap-3">
        {s.audioUrl && <button className="btn" onClick={() => window.dispatchEvent(new CustomEvent('play', { detail: s }))}>Play</button>}
        {s.audioUrl && !!playlists.data?.items?.length && <select className="field !w-auto" aria-label={`Add ${s.title} to a playlist`} value="" onChange={e => run(send(`/api/playlists/${e.target.value}/songs`, { songId: s.id }), 'Added to playlist')}>
          <option value="" disabled>Add to playlist</option>{playlists.data.items.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>}
        {s.audioUrl && typeof s.shared === 'boolean' && !onRemove && <button className="font-bold text-brand" onClick={() => run(send(`/api/songs/${s.id}/share`, { shared: !s.shared }, 'PATCH'), s.shared ? 'Song is private again' : 'Shared to Discover, including its lyrics')}>{s.shared ? 'Stop sharing' : 'Share'}</button>}
        {onRemove && <button className="font-bold text-red-700" onClick={() => onRemove(s.id)}>Remove</button>}
      </div></div>)}</div>);
}
