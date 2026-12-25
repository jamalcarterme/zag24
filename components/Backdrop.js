export default function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="world-map absolute inset-0" />
      <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <g fill="none" stroke="#C9A24B" strokeWidth="1.2" strokeLinecap="round">
          <path className="arc" d="M300 330 Q520 120 760 280" /><path className="arc" style={{ animationDelay: '1.5s' }} d="M560 300 Q700 140 900 220" /><path className="arc" style={{ animationDelay: '3s' }} d="M520 380 Q640 250 820 360" />
        </g>
        <g fill="#C9A24B">{[[300, 330], [760, 280], [900, 220], [820, 360], [560, 300]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" />)}</g>
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-px bg-[#CDD2DC]/30" />
    </div>
  );
}
