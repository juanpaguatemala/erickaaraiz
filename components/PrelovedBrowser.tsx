'use client';

import { useMemo, useState } from 'react';
import type { PricingConfig } from '@/lib/pricing';
import type { Product } from '@/lib/types';
import { prelovedSize, prelovedType } from '@/lib/preloved';
import { ProductCard } from './ProductCard';

const SIZE_ORDER = ['XS', 'S', 'SM', 'M', 'L', 'XL', 'XXL'];
const sizeRank = (s: string) => {
  const i = SIZE_ORDER.indexOf(s.toUpperCase());
  return i >= 0 ? i : 100 + (parseInt(s, 10) || 0);
};

/** Catálogo Pre-Loved con filtros por tipo de prenda y talla. */
export function PrelovedBrowser({ products, pricing }: { products: Product[]; pricing: PricingConfig }) {
  const [type, setType] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);

  const meta = useMemo(() => products.map((p) => ({ p, type: prelovedType(p.name), size: prelovedSize(p.name) })), [products]);
  const types = useMemo(() => { const n = new Map<string, number>(); meta.forEach((m) => n.set(m.type, (n.get(m.type) ?? 0) + 1)); return [...n.keys()].sort((a, b) => n.get(b)! - n.get(a)!); }, [meta]);
  const sizes = useMemo(() => [...new Set(meta.map((m) => m.size).filter((s): s is string => !!s))].sort((a, b) => sizeRank(a) - sizeRank(b)), [meta]);
  const shown = meta.filter((m) => (!type || m.type === type) && (!size || m.size === size));
  const available = meta.filter((m) => m.p.availability !== 'agotado').length;

  if (!products.length) {
    return (
      <p className="rounded-3xl bg-white p-10 text-center text-[18px] text-tinta-700 ring-1 ring-rosa-100">
        Estamos preparando nuevas prendas. Vuelve pronto: cada semana llegan piezas únicas.
      </p>
    );
  }

  return (
    <div>
      <div className="grid gap-4 rounded-3xl bg-white/80 p-5 ring-1 ring-rosa-100 sm:p-6">
        <Chips label="Prenda" all="Todas" options={types} value={type} onChange={setType} />
        {sizes.length > 1 && <Chips label="Talla" all="Todas" options={sizes} value={size} onChange={setSize} />}
      </div>

      <p className="mt-6 text-[15px] text-tinta-700" aria-live="polite">
        {shown.length === meta.length
          ? `${available} ${available === 1 ? 'pieza disponible' : 'piezas disponibles'}`
          : `${shown.length} de ${meta.length} prendas`}
      </p>

      {shown.length ? (
        <div className="mt-4 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {shown.map(({ p }) => <ProductCard key={p.id} product={p} pricing={pricing} />)}
        </div>
      ) : (
        <p className="mt-4 rounded-3xl bg-white p-8 text-center text-[16px] text-tinta-700 ring-1 ring-rosa-100">
          No hay prendas con esos filtros por ahora.{' '}
          <button type="button" className="text-rosa-700 underline underline-offset-4" onClick={() => { setType(null); setSize(null); }}>
            Ver todas
          </button>
        </p>
      )}
    </div>
  );
}

function Chips({ label, all, options, value, onChange }: { label: string; all: string; options: string[]; value: string | null; onChange: (v: string | null) => void }) {
  const chip = (active: boolean) =>
    `rounded-full px-4 py-2 text-[14px] transition-colors ${active ? 'bg-ciruela-700 text-white' : 'bg-white text-ciruela-700 ring-1 ring-rosa-200 hover:ring-rosa-400'}`;
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 w-14 text-[14px] font-medium text-tinta-700">{label}</span>
      <button type="button" aria-pressed={!value} className={chip(!value)} onClick={() => onChange(null)}>{all}</button>
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={value === o} className={chip(value === o)} onClick={() => onChange(value === o ? null : o)}>
          {o}
        </button>
      ))}
    </div>
  );
}
