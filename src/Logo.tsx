// Placeholder wordmark: a two-line heavy word plus a four-petal gradient gem, drawn for this project.
const petal = 'M0 -3 C -8 -8 -11 -15 -8.5 -21 C -4.5 -25.5 4.5 -25.5 8.5 -21 C 11 -15 8 -8 0 -3 Z';

export default function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} role="img" aria-label="VideoGen" viewBox="0 0 162 80" width="162" height="80">
      <defs>
        <linearGradient id="pg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7ee38f" /><stop offset="1" stopColor="#16c6a6" /></linearGradient>
        <linearGradient id="pg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9b8ff" /><stop offset="1" stopColor="#7aa5ff" /></linearGradient>
        <linearGradient id="pg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff9be0" /><stop offset="1" stopColor="#b98cff" /></linearGradient>
        <linearGradient id="pg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4de3e0" /><stop offset="1" stopColor="#14b8ff" /></linearGradient>
      </defs>
      <text x="0" y="38" fontFamily="Figtree, system-ui, sans-serif" fontWeight="800" fontSize="44" letterSpacing="-2.2" fill="#000">Video</text>
      <text x="30" y="79" fontFamily="Figtree, system-ui, sans-serif" fontWeight="800" fontSize="50" letterSpacing="-2.5" fill="#000">Gen</text>
      <g transform="translate(137 25) scale(1.08)">
        <path d={petal} fill="url(#pg1)" transform="rotate(-45)" />
        <path d={petal} fill="url(#pg2)" transform="rotate(45)" />
        <path d={petal} fill="url(#pg3)" transform="rotate(-135)" />
        <path d={petal} fill="url(#pg4)" transform="rotate(135)" />
      </g>
    </svg>
  );
}
