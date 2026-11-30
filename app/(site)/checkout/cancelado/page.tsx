import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Pago cancelado', robots: { index: false } };

export default function CancelPage() {
  return (
    <div className="contenedor max-w-2xl pt-16 text-center md:pt-24">
      <h1 className="text-[clamp(40px,6vw,64px)] italic">Pago no completado</h1>
      <p className="mt-6 text-[18px] text-tinta-700">No se hizo ningún cargo. Tus productos siguen en el carrito.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/checkout" className="btn-primario">Intentar de nuevo</Link>
        <Link href="/carrito" className="btn-suave">Ver carrito</Link>
      </div>
    </div>
  );
}
