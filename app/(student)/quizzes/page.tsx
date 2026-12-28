'use client';
import { useState } from 'react';
import { useGet, State, Table } from '@/components/Data';
import { send, EP } from '@/lib/api';
export default function Quizzes() {
  const mats = useGet(EP.materials); const past = useGet(EP.quizzes);
  const [quiz, setQ] = useState<any>(); const [res, setR] = useState<any>(); const [err, setErr] = useState(''); const [busy, setBusy] = useState('');
  const vals = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); setErr(''); return Object.fromEntries(Array.from(new FormData(e.currentTarget).entries())); };
  return (<div className="max-w-xl space-y-4 pb-24"><h1 className="text-3xl font-extrabold">Quizzes</h1>
    <form className="flex flex-wrap gap-2" onSubmit={e => { const v = vals(e); setBusy('Building your quiz'); send(EP.quizzes, v).then(q => { setQ(q); setR(undefined); }).catch(x => setErr(x.message)).finally(() => setBusy('')); }}>
      <select name="materialId" required className="field">{mats.data?.items?.map((m: any) => <option key={m.id} value={m.id}>{m.title}</option>)}</select>
      <select name="difficulty" className="field"><option>easy</option><option>medium</option><option>hard</option></select><button className="btn" disabled={!!busy}>Start quiz</button></form>
    {quiz && !res && <form className="space-y-3" onSubmit={e => { const answers = vals(e); setBusy('Marking your answers'); send(EP.submit.replace(':id', quiz.id), { answers }).then(setR).catch(x => setErr(x.message)).finally(() => setBusy('')); }}>
      {quiz.questions.map((q: any) => <fieldset key={q.id} className="card"><legend className="font-bold">{q.text}</legend>{q.options ? q.options.map((o: string) => <label key={o} className="block"><input type="radio" name={q.id} value={o} required /> {o}</label>) : <input name={q.id} className="field" required />}</fieldset>)}
      <button className="btn" disabled={!!busy}>Submit answers</button></form>}
    {res && <div className="card"><b className="text-2xl">Score: {res.score}%</b><Table rows={res.results ?? []} /></div>}
    {err && <p role="alert" className="text-red-700">{err}</p>}<State data={past.data} error={past.error} />{past.data && <Table rows={past.data.items ?? []} />}</div>);
}
