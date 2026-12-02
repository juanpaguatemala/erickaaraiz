import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Pago no completado', robots: { index: false } };

export default function PaymentCancelled() {
  return (
    <div className="contenedor max-w-2xl pt-16 text-center md:pt-24">
      <h1 className="text-[clamp(36px,6vw,56px)]">Pago no completado</h1>
      <p className="mt-6 text-[18px] text-tinta-700">No se hizo ningún cargo. Puedes volver a abrir el link que te enviaron para intentarlo de nuevo.</p>
      <Link href="/" className="btn-suave mt-10">Ir al inicio</Link>
    </div>
  );
}
