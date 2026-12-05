'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import type { PricingConfig } from '@/lib/pricing';
import type { Category, SearchResult } from '@/lib/types';
import { ProductCard } from './ProductCard';
import { PrelovedNote } from '@/components/PrelovedNote';
import { isPreloved } from '@/lib/preloved';

const SUGGESTIONS = ['Maquillaje', 'Carteras', 'Bolsos', 'Perfumes', 'Accesorios', 'Organizadores', 'Belleza', 'Cuidado personal'];

export function ShopBrowser({ categories, pricing }: { categories: Category[]; pricing: PricingConfig }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get('q') ?? '');
  const [data, setData] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reqId = useRef(0);
  const qs = sp.toString();

  const update = useCallback(
    (patch: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(sp.toString());
      Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
      if (resetPage) next.delete('page');
      router.replace(`${pathname}${next.toString() ? `?${next}` : ''}`, { scroll: false });
    },
    [sp, router, pathname],
  );

  const load = useCallback(async () => {
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/productos?${qs}`);
      const body = await res.json();
      if (id !== reqId.current) return;
      if (!res.ok) throw new Error(body.error ?? 'No se pudo cargar la tienda.');
      setData(body as SearchResult);
    } catch (e) {
      if (id === reqId.current) setError(e instanceof Error ? e.message : 'No se pudo cargar la tienda.');
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  }, [qs]);

  useEffect(() => { load(); }, [load]);

  // búsqueda mientras escribe (con pausa)
  useEffect(() => {
    if (q === (sp.get('q') ?? '')) return;
    const t = setTimeout(() => update({ q: q.trim() || null }), 450);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const page = Number(sp.get('page') ?? 1);
  const hasFilters = ['q', 'category', 'min', 'max'].some((k) => sp.get(k));
  const activeCat = categories.find((c) => c.slug === sp.get('category'));

  return (
    <div>
      <form role="search" onSubmit={(e) => { e.preventDefault(); update({ q: q.trim() || null }); }} className="relative">
        <label htmlFor="q" className="sr-only">Buscar productos</label>
        <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-rosa-400" strokeWidth={1.5} />
        <input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder="¿Qué estás buscando?" className="campo rounded-full py-4 pl-14 text-[17px]" />
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => { setQ(s); update({ q: s }); }} className="rounded-full border border-beige-200 px-3.5 py-1.5 text-[14px] text-tinta-700 hover:border-rosa-300 hover:text-rosa-700">
            {s}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-3 rounded-2xl border border-beige-100 bg-beige-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="f-cat" className="etiqueta text-[14px]">Categoría</label>
          <select id="f-cat" className="campo py-2.5" value={sp.get('category') ?? ''} onChange={(e) => update({ category: e.target.value || null })}>
            <option value="">Todas</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <PriceInput label="Precio mínimo (Q)" id="f-min" value={sp.get('min') ?? ''} onCommit={(v) => update({ min: v })} />
        <PriceInput label="Precio máximo (Q)" id="f-max" value={sp.get('max') ?? ''} onCommit={(v) => update({ max: v })} />
        <div>
          <label htmlFor="f-sort" className="etiqueta text-[14px]">Ordenar por</label>
          <select id="f-sort" className="campo py-2.5" value={sp.get('sort') ?? 'relevancia'} onChange={(e) => update({ sort: e.target.value === 'relevancia' ? null : e.target.value })}>
            <option value="relevancia">Relevancia</option>
            <option value="precio_asc">Precio: menor a mayor</option>
            <option value="precio_desc">Precio: mayor a menor</option>
            <option value="recientes">Más recientes</option>
          </select>
        </div>
      </div>

      {activeCat && isPreloved(activeCat.slug, activeCat.name) && <PrelovedNote className="mt-6" />}
      <div aria-live="polite" className="mt-6 flex min-h-6 items-center justify-between text-[15px] text-tinta-700">
        <span>{loading ? 'Buscando productos…' : data && !error ? `${data.total} ${data.total === 1 ? 'producto' : 'productos'}` : ''}</span>
        {hasFilters && <button type="button" onClick={() => { setQ(''); router.replace(pathname, { scroll: false }); }} className="text-rosa-700 underline">Quitar filtros</button>}
      </div>

      {error ? (
        <div className="mt-8 rounded-2xl bg-rosa-50 p-8 text-center">
          <p className="text-rosa-700">{error}</p>
          <button type="button" onClick={load} className="btn-suave mt-4">Intentar de nuevo</button>
        </div>
      ) : loading && !data ? (
        <SkeletonGrid />
      ) : data && data.items.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-rosa-50 p-10 text-center">
          <p className="font-serif text-[26px] text-tinta-900">No encontré productos{sp.get('q') ? ` para «${sp.get('q')}»` : ''}</p>
          <p className="mt-2 text-tinta-700">Prueba con otra palabra, como «bolsos» o «maquillaje», o quita los filtros de precio.</p>
        </div>
      ) : data ? (
        <div className={`mt-6 grid grid-cols-2 gap-x-4 gap-y-10 transition-opacity sm:gap-x-6 lg:grid-cols-3 ${loading ? 'opacity-50' : ''}`} aria-busy={loading}>
          {data.items.map((p) => <ProductCard key={p.id} product={p} pricing={pricing} />)}
        </div>
      ) : null}

      {data && data.totalPages > 1 && !error && (
        <nav aria-label="Paginación" className="mt-14 flex items-center justify-center gap-2">
          <button type="button" className="btn-suave px-4 py-2" disabled={page <= 1 || loading} onClick={() => { update({ page: String(page - 1) }, false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Anterior</button>
          <span className="px-3 text-[15px] text-tinta-700">Página {page} de {data.totalPages}</span>
          <button type="button" className="btn-suave px-4 py-2" disabled={page >= data.totalPages || loading} onClick={() => { update({ page: String(page + 1) }, false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Siguiente</button>
        </nav>
      )}
    </div>
  );
}

function PriceInput({ id, label, value, onCommit }: { id: string; label: string; value: string; onCommit: (v: string | null) => void }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const commit = () => { const n = v.replace(/[^\d.]/g, ''); if (n !== value) onCommit(n || null); };
  return (
    <div>
      <label htmlFor={id} className="etiqueta text-[14px]">{label}</label>
      <input id={id} inputMode="decimal" className="campo py-2.5" value={v} onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} placeholder="—" />
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[4/5] rounded-2xl bg-beige-100" />
          <div className="mt-4 h-4 w-3/4 rounded bg-beige-100" />
          <div className="mt-2 h-6 w-1/3 rounded bg-beige-100" />
        </div>
      ))}
    </div>
  );
}
