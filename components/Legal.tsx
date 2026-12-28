import { Page } from './Site';
export default function Legal({ title, items }: { title: string; items: string[][] }) {
  return <Page><article className="wrap max-w-3xl py-12"><h1 className="mb-2 text-4xl font-black">{title}</h1><p className="text-mute">Last updated 27 December 2026</p>{items.map(([h, p]) => <section key={h} className="mt-6"><h2 className="text-xl font-bold">{h}</h2><p className="text-mute">{p}</p></section>)}</article></Page>;
}
