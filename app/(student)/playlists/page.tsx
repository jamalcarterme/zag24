'use client';
import { useState } from 'react';
import { useGet, State } from '@/components/Data';
import Songs from '@/components/Songs';
import { api, send } from '@/lib/api';

function Open({ id, onDelete }: { id: string; onDelete: () => void }) {
  const { data, error, load } = useGet(`/api/playlists/${id}`); const [msg, setMsg] = useState('');
  const fail = (e: any) => setMsg(e.message);
  if (!data) return <State data={data} error={error} />;
  return (<section className="space-y-3"><h2 className="text-xl font-bold">{data.name}</h2>
    <Songs rows={data.items} reload={load} onRemove={s => api(`/api/playlists/${id}/songs/${s}`, { method: 'DELETE' }).then(load).catch(fail)} />
    <button className="font-bold text-red-700" onClick={() => api(`/api/playlists/${id}`, { method: 'DELETE' }).then(onDelete).catch(fail)}>Delete playlist</button>
    {msg && <p role="alert">{msg}</p>}</section>);
}
export default function Playlists() {
  const { data, error, load } = useGet('/api/playlists'); const [id, setId] = useState(''); const [msg, setMsg] = useState('');
  return (<div className="space-y-4 pb-24"><h1 className="text-3xl font-extrabold">Playlists</h1>
    <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); const f = e.currentTarget; send('/api/playlists', Object.fromEntries(Array.from(new FormData(f).entries()))).then(() => { f.reset(); setMsg(''); load(); }).catch(x => setMsg(x.message)); }}>
      <input name="name" placeholder="Playlist name" required className="field !w-52" /><button className="btn">Add</button></form>
    {msg && <p role="alert">{msg}</p>}<State data={data} error={error} />
    <div className="flex flex-wrap gap-2">{data?.items?.map((p: any) => <button key={p.id} aria-pressed={id === p.id} className={`rounded-full border px-4 py-2 font-bold ${id === p.id ? 'bg-brand text-white' : 'bg-white'}`} onClick={() => setId(p.id)}>{p.name}</button>)}</div>
    {id ? <Open key={id} id={id} onDelete={() => { setId(''); load(); }} /> : <p className="text-mute">Pick a playlist to see its songs. Add songs from My music or Discover.</p>}</div>);
}
