import type { Metadata } from 'next';
import Link from 'next/link';
import { ClearCart } from '@/components/ClearCart';
import { formatGTQ } from '@/lib/format';
import { reconcileOrder } from '@/lib/orders';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Gracias por tu compra', robots: { index: false } };

export default async function SuccessPage({ searchParams }: PageProps<'/checkout/exito'>) {
  const { pedido, tienda } = await searchParams;
  const semilla = tienda === 'semilla';
  const id = typeof pedido === 'string' && /^[0-9a-f-]{36}$/i.test(pedido) ? pedido : null;
  const order = id ? await reconcileOrder(id).catch(() => null) : null;
  const paid = order?.status === 'pagado';

  return (
    <div className="contenedor max-w-2xl pt-16 text-center md:pt-24">
      {!semilla && <ClearCart />}
      <h1 className="text-[clamp(40px,6vw,64px)] "><span className="manuscrita text-[1.3em]">¡Gracias!</span></h1>
      <div className="mx-auto mt-6 h-px w-24 bg-rosa-300" />
      {order ? (
        <>
          <p className="mt-6 text-[18px] text-tinta-700">
            {paid ? 'Tu pago fue confirmado.' : 'Estamos confirmando tu pago. Recibirás la confirmación en unos minutos.'}
          </p>
          <p className="mt-3 font-serif text-[24px] text-tinta-900">Pedido n.º {order.order_number}, total {formatGTQ(Number(order.total))}</p>
        </>
      ) : (
        <p className="mt-6 text-[18px] text-tinta-700">Recibimos tu compra.</p>
      )}
      <p className="mt-4 text-tinta-700">Te contactaremos por teléfono o correo para coordinar la entrega.</p>
      <Link href={semilla ? '/semilla-mia' : '/tienda'} className="btn-suave mt-10">Seguir comprando</Link>
    </div>
  );
}
