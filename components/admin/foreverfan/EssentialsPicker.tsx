'use client';

import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Search, X } from 'lucide-react';

export interface PickerProduct {
  id: string;
  name: string;
  image: string | null;
  category: string | null;
}

const MAX = 12;

/** Selector de productos para Fan Essentials: buscar, agregar, ordenar y quitar. */
export function EssentialsPicker({ products, initial }: { products: PickerProduct[]; initial: string[] }) {
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const [selected, setSelected] = useState<string[]>(initial.filter((id) => byId.has(id)));
  const [q, setQ] = useState('');

  const results = useMemo(() => {
    const term = q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const chosen = new Set(selected);
    return products
      .filter((p) => !chosen.has(p.id))
      .filter((p) => !term || `${p.name} ${p.category ?? ''}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(term))
      .slice(0, 40);
  }, [q, products, selected]);

  const move = (i: number, d: number) =>
    setSelected((s) => {
      const n = [...s];
      const j = i + d;
      if (j < 0 || j >= n.length) return s;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const full = selected.length >= MAX;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <input type="hidden" name="ids" value={selected.join(',')} />

      <div>
        <h3 className="mb-3 font-sans text-[16px] font-medium text-tinta-800">
          En Fan Essentials ({selected.length} de {MAX})
        </h3>
        {selected.length === 0 ? (
          <p className="rounded-xl border border-dashed border-rosa-200 bg-white px-4 py-8 text-center text-[15px] text-tinta-700">
            Aún no hay productos. Búscalos a la derecha y presiona «Agregar».
          </p>
        ) : (
          <ol className="grid gap-2">
            {selected.map((id, i) => {
              const p = byId.get(id)!;
              return (
                <li key={id} className="flex items-center gap-3 rounded-xl bg-white p-2 pr-3 ring-1 ring-beige-100">
                  <Thumb src={p.image} />
                  <span className="min-w-0 flex-1 truncate text-[15px]">{p.name}</span>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Subir ${p.name}`} className="rounded-lg p-1.5 text-tinta-700 hover:bg-rosa-50 disabled:opacity-30"><ArrowUp size={16} /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === selected.length - 1} aria-label={`Bajar ${p.name}`} className="rounded-lg p-1.5 text-tinta-700 hover:bg-rosa-50 disabled:opacity-30"><ArrowDown size={16} /></button>
                  <button type="button" onClick={() => setSelected((s) => s.filter((x) => x !== id))} aria-label={`Quitar ${p.name}`} className="rounded-lg p-1.5 text-rosa-700 hover:bg-rosa-50"><X size={16} /></button>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div>
        <label htmlFor="ess-q" className="etiqueta">Buscar en la tienda</label>
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-tinta-700" />
          <input id="ess-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre o categoría" className="campo pl-9" />
        </div>
        {full && <p className="mt-2 text-[13px] text-rosa-700">Llegaste al máximo de {MAX}. Quita uno para agregar otro.</p>}
        <ul className="mt-3 grid max-h-[460px] gap-2 overflow-y-auto overflow-x-hidden pr-1">
          {results.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-xl bg-white p-2 pr-3 ring-1 ring-beige-100">
              <Thumb src={p.image} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px]">{p.name}</span>
                {p.category && <span className="block text-[12px] text-tinta-700">{p.category}</span>}
              </span>
              <button type="button" disabled={full} onClick={() => setSelected((s) => [...s, p.id])} className="rounded-full bg-ciruela-700 px-3 py-1.5 text-[13px] text-white hover:bg-ciruela-600 disabled:opacity-40">
                Agregar
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="px-2 py-4 text-[14px] text-tinta-700">No hay productos con ese nombre.</li>}
        </ul>
      </div>
    </div>
  );
}

function Thumb({ src }: { src: string | null }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" /> : <span className="h-11 w-11 shrink-0 rounded-lg bg-rosa-100" />;
}
