'use client';

import { useEffect, useState } from 'react';

const UNITS = [
  { key: 'd', label: 'Días' },
  { key: 'h', label: 'Horas' },
  { key: 'm', label: 'Minutos' },
  { key: 's', label: 'Segundos' },
] as const;

function parts(target: number, now: number) {
  const diff = Math.max(0, target - now);
  return {
    d: Math.floor(diff / 86_400_000),
    h: Math.floor((diff / 3_600_000) % 24),
    m: Math.floor((diff / 60_000) % 60),
    s: Math.floor((diff / 1000) % 60),
    done: diff === 0,
  };
}

/** Cuenta regresiva en vivo hacia una fecha ISO (UTC). */
export function Countdown({ targetISO }: { targetISO: string }) {
  const target = new Date(targetISO).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const p = parts(target, now ?? target - 1);
  if (now !== null && p.done) {
    return <p className="font-script text-[44px] text-rosa-500">¡Llegó el gran día!</p>;
  }
  return (
    <div role="timer" aria-live="off" className="grid grid-cols-4 gap-2 sm:gap-4">
      {UNITS.map((u) => (
        <div key={u.key} className="rounded-2xl bg-white/80 px-2 py-4 text-center shadow-tarjeta ring-1 ring-white sm:px-4 sm:py-6">
          <span className="block font-serif text-[clamp(30px,7vw,60px)] leading-none tabular-nums text-ciruela-800">
            {now === null ? '–' : String(p[u.key]).padStart(u.key === 'd' ? 1 : 2, '0')}
          </span>
          <span className="mt-2 block text-[13px] text-tinta-700 sm:text-[15px]">{u.label}</span>
        </div>
      ))}
    </div>
  );
}
