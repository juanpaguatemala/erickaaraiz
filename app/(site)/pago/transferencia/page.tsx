import type { Metadata } from 'next';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { ClearCart } from '@/components/ClearCart';
import { getSettings } from '@/lib/data';
import { formatGTQ } from '@/lib/format';
import { bankAccounts, whatsappLink } from '@/lib/payments';
import { METHOD_LABEL, type DeliveryMethod } from '@/lib/shipping';
import { serviceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Pago por transferencia', robots: { index: false } };

export default async function TransferPage({ searchParams }: PageProps<'/pago/transferencia'>) {
  const { pedido, tienda } = await searchParams;
  const semilla = tienda === 'semilla';
  const id = typeof pedido === 'string' && /^[0-9a-f-]{36}$/i.test(pedido) ? pedido : null;
  const [settings, order] = await Promise.all([
    getSettings(),
    id
      ? serviceClient()
          .from('orders')
          .select('order_number, customer_name, total, discount, status, payment_method, delivery_method')
          .eq('id', id)
          .maybeSingle()
          .then((r) => r.data)
      : Promise.resolve(null),
  ]);
  const accounts = bankAccounts(settings.payments);

  if (!order || order.payment_method !== 'transferencia') {
    return (
      <div className="contenedor max-w-2xl pt-16 text-center md:pt-24">
        <h1 className="text-[40px]">No encontramos ese pedido</h1>
        <p className="mt-4 text-tinta-700">Si ya hiciste tu pedido, escríbenos por WhatsApp y te ayudamos.</p>
        <Link href="/tienda" className="btn-suave mt-8">Ir a la tienda</Link>
      </div>
    );
  }

  const total = formatGTQ(Number(order.total));
  const paid = order.status === 'pagado';
  const message = `Hola, envío el comprobante de transferencia del pedido n.º ${order.order_number} por ${total}. A nombre de ${order.customer_name}.`;

  return (
    <div className="contenedor max-w-2xl pt-16 md:pt-24">
      {!semilla && <ClearCart />}
      <div className="text-center">
        <h1 className="text-[clamp(40px,6vw,64px)]"><span className="manuscrita text-[1.3em]">¡Gracias!</span></h1>
        <div className="mx-auto mt-6 h-px w-24 bg-rosa-300" />
        <p className="mt-6 text-[18px] text-tinta-700">
          {paid ? 'Tu transferencia ya fue confirmada.' : 'Tu pedido quedó registrado. Para confirmarlo, realiza la transferencia y envíanos el comprobante.'}
        </p>
        <p className="mt-3 font-serif text-[26px] text-tinta-900">Pedido n.º {order.order_number}</p>
        <p className="mt-1 text-[18px]">
          Total a transferir: <strong className="font-serif text-[24px] text-ciruela-800">{total}</strong>
        </p>
        {Number(order.discount) > 0 && (
          <p className="text-[15px] text-ciruela-700">Incluye {formatGTQ(Number(order.discount))} de descuento por pagar con transferencia.</p>
        )}
      </div>

      {!paid && (
        <>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {accounts.map((a) => (
              <li key={a.number} className="rounded-2xl bg-white p-5 shadow-tarjeta">
                <p className="font-serif text-[20px] text-ciruela-800">{a.bank}</p>
                <p className="mt-2 text-[15px] text-tinta-700">Cuenta {a.type.toLowerCase()}</p>
                <p className="select-all font-medium tabular-nums text-[22px] tracking-wide text-tinta-900">{a.number}</p>
                <p className="mt-1 text-[15px] text-tinta-700">{a.holder}</p>
              </li>
            ))}
          </ul>
          <ol className="mt-8 grid gap-2 text-[16px] text-tinta-700">
            <li>1. Transfiere o deposita <strong>{total}</strong> a una de las cuentas.</li>
            <li>2. Envíanos el comprobante por WhatsApp con tu número de pedido.</li>
            <li>3. Confirmamos el pago y coordinamos {order.delivery_method === 'recoger' ? 'la entrega en zona 13' : `el envío (${METHOD_LABEL[order.delivery_method as DeliveryMethod] ?? 'a domicilio'})`}.</li>
          </ol>
          <div className="mt-8 text-center">
            <a href={whatsappLink(settings.payments.whatsapp, message)} target="_blank" rel="noopener noreferrer" className="btn-primario">
              <MessageCircle className="h-4 w-4" /> Enviar comprobante por WhatsApp
            </a>
          </div>
        </>
      )}
      <p className="mt-10 text-center"><Link href={semilla ? '/semilla-mia' : '/tienda'} className="text-rosa-700 underline underline-offset-4">Seguir comprando</Link></p>
    </div>
  );
}
