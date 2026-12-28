// Bouncing logo symbol inside a spinning ring that moves through the brand colors.
export default function Loader({ text }: { text: string }) {
  return (<div role="status" className="flex flex-col items-center gap-3 py-6 text-center">
    <span className="relative flex h-32 w-32 items-center justify-center">
      <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin" aria-hidden>
        <circle cx="50" cy="50" r="46" fill="none" stroke="#E7E4F5" strokeWidth="6" />
        <circle cx="50" cy="50" r="46" fill="none" strokeWidth="6" strokeLinecap="round" strokeDasharray="200 90" className="ring-colors" />
      </svg>
      <img src="/mark.png" alt="" className="h-16 w-auto animate-bounce" />
    </span>
    <p className="font-bold text-indigo">{text}</p></div>);
}
