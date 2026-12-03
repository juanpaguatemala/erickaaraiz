'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteProducts, setFeatured } from '@/app/admin/actions';

export interface ProductRow {
  id: string;
  name: string;
  category: string;
  image: string | null;
  provider: string;
  sale: string;
  fixed: boolean;
  status: string;
  featuredRank: number | null;
}

export function ProductTable({ rows }: { rows: ProductRow[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const allChecked = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const someChecked = selected.size > 0 && !allChecked;

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () => setSelected(allChecked ? new Set() : new Set(rows.map((r) => r.id)));

  const remove = () =>
    start(async () => {
      const res = await deleteProducts([...selected]);
      setConfirming(false);
      if (res.ok) {
        setMsg(res.deleted === 1 ? 'Se eliminó 1 producto.' : `Se eliminaron ${res.deleted} productos.`);
        setSelected(new Set());
        router.refresh();
      } else setMsg(res.message ?? 'No se pudieron eliminar.');
    });

  const feature = (id: string, value: string) =>
    start(async () => {
      await setFeatured(id, value ? Number(value) : null);
      router.refresh();
    });

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-1 mb-3 flex min-h-[52px] flex-wrap items-center gap-3 rounded-xl bg-white/95 px-1 py-2 backdrop-blur">
        {selected.size === 0 ? (
          <p className="text-[14px] text-tinta-700">{msg ?? `${rows.length} productos. Marca la casilla de los que quieras eliminar.`}</p>
        ) : confirming ? (
          <>
            <p className="text-[15px] font-medium text-ciruela-800">
              ¿Eliminar {selected.size === 1 ? '1 producto' : `${selected.size} productos`}? No se puede deshacer.
            </p>
            <button type="button" onClick={remove} disabled={pending} className="rounded-full bg-rosa-700 px-4 py-2 text-[14px] font-medium text-white hover:bg-ciruela-700 disabled:opacity-60">
              {pending ? 'Eliminando…' : 'Sí, eliminar'}
            </button>
            <button type="button" onClick={() => setConfirming(false)} disabled={pending} className="rounded-full px-4 py-2 text-[14px] text-tinta-700 hover:bg-beige-50">
              Cancelar
            </button>
          </>
        ) : (
          <>
            <p className="text-[15px] text-ciruela-800">{selected.size === 1 ? '1 seleccionado' : `${selected.size} seleccionados`}</p>
            <button type="button" onClick={() => { setMsg(null); setConfirming(true); }} className="inline-flex items-center gap-2 rounded-full border border-rosa-300 px-4 py-2 text-[14px] font-medium text-rosa-700 hover:bg-rosa-50">
              <Trash2 className="h-4 w-4" /> Eliminar seleccionados
            </button>
            <button type="button" onClick={() => setSelected(new Set())} className="rounded-full px-3 py-2 text-[14px] text-tinta-700 hover:bg-beige-50">
              Quitar selección
            </button>
          </>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-[15px]">
          <thead className="border-b border-beige-100 text-[13px] text-tinta-700">
            <tr>
              <th className="w-10 py-2">
                <input
                  type="checkbox"
                  checked={allChecked}
                  ref={(el) => { if (el) el.indeterminate = someChecked; }}
                  onChange={toggleAll}
                  className="h-4 w-4 accent-ciruela-700"
                  aria-label="Seleccionar todos"
                />
              </th>
              <th className="py-2 font-medium">Producto</th>
              <th className="font-medium">Proveedor</th>
              <th className="font-medium">Venta</th>
              <th className="font-medium">Estado</th>
              <th className="font-medium">Favorito</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-100">
            {rows.map((p) => {
              const checked = selected.has(p.id);
              return (
                <tr key={p.id} className={checked ? 'bg-rosa-50/70' : undefined}>
                  <td className="py-3">
                    <input type="checkbox" checked={checked} onChange={() => toggle(p.id)} className="h-4 w-4 accent-ciruela-700" aria-label={`Seleccionar ${p.name}`} />
                  </td>
                  <td className="py-3 pr-3">
                    <Link href={`/admin/productos/${p.id}`} className="flex items-center gap-3 hover:text-rosa-700">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.image ? <img src={p.image} alt="" className="h-11 w-11 rounded-lg object-cover" /> : <span className="h-11 w-11 rounded-lg bg-beige-100" />}
                      <span>
                        <span className="line-clamp-1">{p.name}</span>
                        <span className="text-[13px] text-tinta-700/70">{p.category}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="tabular-nums">{p.provider}</td>
                  <td className="tabular-nums">
                    {p.sale}
                    {p.fixed && <span className="ml-1.5 rounded-full bg-rosa-100 px-2 py-0.5 text-[11px] text-ciruela-700">fijo</span>}
                  </td>
                  <td className="text-[14px]">{p.status}</td>
                  <td>
                    <select
                      defaultValue={p.featuredRank ?? ''}
                      onChange={(e) => feature(p.id, e.target.value)}
                      disabled={pending}
                      className="campo w-auto py-1.5 text-[14px]"
                      aria-label={`Posición de ${p.name} en favoritos`}
                    >
                      <option value="">—</option>
                      {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
