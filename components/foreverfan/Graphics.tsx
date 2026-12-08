/** Gráficos propios de Forever Fan: cinco siluetas genéricas, ecualizador y boletos. Sin logos ni imágenes oficiales. */

export function FiveSilhouettes({ className = '' }: { className?: string }) {
  const xs = [14, 38, 62, 86, 110];
  const hs = [0, -4, -7, -4, 0];
  return (
    <svg viewBox="0 0 124 70" className={className} aria-hidden="true">
      {xs.map((x, i) => (
        <g key={x} transform={`translate(${x} ${hs[i] + 6})`} fill="currentColor">
          <circle cx="0" cy="9" r="7" />
          <path d="M-11 64 L-11 30 Q-11 19 0 19 Q11 19 11 30 L11 64 Z" />
        </g>
      ))}
    </svg>
  );
}

export function Equalizer({ className = '' }: { className?: string }) {
  const bars = [6, 12, 20, 14, 26, 18, 10, 22, 14, 8];
  return (
    <svg viewBox="0 0 60 28" className={className} aria-hidden="true">
      {bars.map((h, i) => (
        <rect key={i} x={i * 6} y={28 - h} width="3.2" height={h} rx="1.6" fill="currentColor" />
      ))}
    </svg>
  );
}

export function Ticket({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 64" className={className} aria-hidden="true">
      <path
        d="M8 4h104a4 4 0 0 1 4 4v14a10 10 0 0 0 0 20v14a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V42a10 10 0 0 0 0-20V8a4 4 0 0 1 4-4Z"
        fill="currentColor"
      />
      <path d="M84 10v44" stroke="white" strokeWidth="2" strokeDasharray="4 4" opacity=".8" />
      <path d="M34 26h34M34 36h24" stroke="white" strokeWidth="3" strokeLinecap="round" opacity=".85" />
      <path d="M100 27l2.4 4.8 5.3.8-3.9 3.7.9 5.3-4.7-2.5-4.7 2.5.9-5.3-3.9-3.7 5.3-.8Z" fill="white" opacity=".9" />
    </svg>
  );
}
