'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Category, GalleryPhoto } from '@/lib/types';

export function Gallery({ photos, categories, filters = true }: { photos: GalleryPhoto[]; categories: Category[]; filters?: boolean }) {
  const [cat, setCat] = useState<number | 'todas'>('todas');
  const [open, setOpen] = useState<number | null>(null);
  const used = useMemo(() => categories.filter((c) => photos.some((p) => p.category_id === c.id)), [categories, photos]);
  const list = cat === 'todas' ? photos : photos.filter((p) => p.category_id === cat);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % list.length));
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? i : (i - 1 + list.length) % list.length));
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, list.length]);

  if (!photos.length) return <p className="text-tinta-700">Muy pronto compartiré aquí mis fotografías.</p>;
  const current = open !== null ? list[open] : null;

  return (
    <div>
      {filters && used.length > 1 && (
        <div role="group" aria-label="Filtrar por categoría" className="mb-8 flex flex-wrap gap-2">
          {[{ id: 'todas' as const, name: 'Todas' }, ...used].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={cat === c.id}
              onClick={() => setCat(c.id)}
              className={`rounded-full border px-4 py-2 text-[15px] transition-colors ${cat === c.id ? 'border-rosa-600 bg-rosa-600 text-white' : 'border-beige-200 text-tinta-700 hover:border-rosa-300'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      <ul className="columns-2 gap-3 sm:gap-4 md:columns-3">
        {list.map((p, i) => (
          <li key={p.id} className="mb-3 break-inside-avoid sm:mb-4">
            <button type="button" onClick={() => setOpen(i)} className="block w-full overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={p.alt || p.caption || 'Fotografía de Ericka'} loading="lazy" className="w-full transition-transform duration-500 hover:scale-[1.02]" />
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <div role="dialog" aria-modal="true" aria-label="Fotografía ampliada" className="fixed inset-0 z-50 flex items-center justify-center bg-tinta-900/90 p-4" onClick={() => setOpen(null)}>
          <button type="button" aria-label="Cerrar" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={() => setOpen(null)}>
            <X className="h-6 w-6" />
          </button>
          {list.length > 1 && (
            <>
              <button type="button" aria-label="Anterior" className="absolute left-3 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); setOpen((open! - 1 + list.length) % list.length); }}>
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button type="button" aria-label="Siguiente" className="absolute right-3 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); setOpen((open! + 1) % list.length); }}>
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <figure className="max-h-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.url} alt={current.alt || current.caption || 'Fotografía de Ericka'} className="max-h-[80vh] w-auto rounded-xl" />
            {current.caption && <figcaption className="mt-3 text-center text-white/90">{current.caption}</figcaption>}
          </figure>
        </div>
      )}
    </div>
  );
}
