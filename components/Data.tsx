'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
export function useGet<T = any>(path: string) {
  const [data, set] = useState<T>(); const [error, setErr] = useState('');
  const load = useCallback(() => { setErr(''); api<T>(path).then(set).catch(e => setErr(e.message)); }, [path]);
  useEffect(load, [load]);
  return { data, error, load };
}
export function State({ error, data }: { error: string; data: unknown }) {
  if (error) return <p role="alert" className="card text-mute">{error}</p>;
  return data ? null : <div className="h-24 animate-pulse rounded-lg bg-neutral-200" />;
}
export function Table({ rows, onPlay }: { rows: any[]; onPlay?: boolean }) {
  if (!rows.length) return <p className="card text-mute">Nothing here yet.</p>;
  const cols = Object.keys(rows[0]).filter(k => !['id', '_id', 'audioUrl', 'lyrics', 'shared'].includes(k));
  return (<div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white"><table className="w-full text-left text-sm">
    <thead><tr className="text-mute">{cols.map(c => <th key={c} className="p-3 capitalize">{c}</th>)}<th /></tr></thead>
    <tbody>{rows.map((r, i) => <tr key={r.id ?? r._id ?? i} className="border-t border-neutral-200">{cols.map(c => <td key={c} className="p-3">{String(r[c] ?? '')}</td>)}
      <td>{onPlay && r.audioUrl && <button className="pr-3 font-bold text-brand" onClick={() => window.dispatchEvent(new CustomEvent('play', { detail: r }))}>Play</button>}</td></tr>)}</tbody></table></div>);
}
