'use client';
export function Reveal({ children, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>;
}
export function Equalizer() {
  return <div aria-hidden className="mt-10 flex h-16 items-end gap-1.5">{Array.from({ length: 24 }, (_, i) => <span key={i} className="eq h-full w-2 rounded-full bg-gold" style={{ animationDelay: `${-(i % 7) * 0.17}s` }} />)}</div>;
}
