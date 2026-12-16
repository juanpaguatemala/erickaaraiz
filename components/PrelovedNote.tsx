import Link from 'next/link';
import { PRELOVED } from '@/lib/preloved';

/** Bloque de presentación de Pre-Loved (ficha de producto y filtro de la tienda). */
export function PrelovedNote({ className = '' }: { className?: string }) {
  return (
    <section aria-label="Sobre Pre-Loved" className={`rounded-3xl border border-rosa-200 bg-gradient-to-br from-rosa-50 to-champagne-100 p-6 sm:p-7 ${className}`}>
      <h2 className="font-serif text-[22px] leading-snug text-ciruela-800 sm:text-[24px]">{PRELOVED.title}</h2>
      <div className="mt-3 grid gap-2.5 text-[16px] leading-relaxed text-tinta-700">
        {PRELOVED.paragraphs.map((p) => <p key={p}>{p}</p>)}
      </div>
      <p className="mt-4 font-medium text-ciruela-700">{PRELOVED.signature}</p>
      <Link href="/preloved" className="btn-suave mt-4 px-5 py-2.5 text-[14px]">Ver todas las prendas Pre-Loved</Link>
    </section>
  );
}
