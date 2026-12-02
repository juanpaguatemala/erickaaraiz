import type { Metadata } from 'next';
import Link from 'next/link';
import { formatGTQ } from '@/lib/format';
import { reconcileLink } from '@/lib/payment-links';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Pago recibido', robots: { index: false } };

export default async function PaymentThanks({ searchParams }: PageProps<'/pago/gracias'>) {
  const { cobro } = await searchParams;
  const id = typeof cobro === 'string' && /^[0-9a-f-]{36}$/i.test(cobro) ? cobro : null;
  const link = id ? await reconcileLink(id).catch(() => null) : null;

  return (
    <div className="contenedor max-w-2xl pt-16 text-center md:pt-24">
      <h1 className="text-[clamp(40px,6vw,64px)]"><span className="manuscrita text-[1.3em]">¡Gracias!</span></h1>
      <div className="mx-auto mt-6 h-px w-24 bg-rosa-300" />
      {link ? (
        <>
          <p className="mt-6 text-[18px] text-tinta-700">
            {link.status === 'pagado' ? 'Tu pago fue recibido.' : 'Estamos confirmando tu pago. En unos minutos quedará registrado.'}
          </p>
          <p className="mt-3 font-serif text-[24px] text-ciruela-800">{link.concept}: {formatGTQ(Number(link.amount))}</p>
        </>
      ) : (
        <p className="mt-6 text-[18px] text-tinta-700">Recibimos tu pago.</p>
      )}
      <Link href="/" className="btn-suave mt-10">Ir al inicio</Link>
    </div>
  );
}
