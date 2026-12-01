import { cancelPaymentLink, verifyPaymentLink } from '@/app/admin/actions';
import { PosForm } from '@/components/admin/PosForm';
import { PosShare } from '@/components/admin/PosShare';
import { ConfirmButton, SubmitButton } from '@/components/admin/SubmitButton';
import { Card, PageTitle, StatusPill } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { formatDate, formatGTQ } from '@/lib/format';
import type { PaymentLink } from '@/lib/payment-links';

export default async function PosPage() {
  const { db } = await requireAdmin();
  const { data } = await db.from('payment_links').select('*').order('created_at', { ascending: false }).limit(100);
  const links = (data ?? []) as PaymentLink[];
  const paidTotal = links.filter((l) => l.status === 'pagado').reduce((n, l) => n + Number(l.amount), 0);
  const pendingTotal = links.filter((l) => l.status === 'pendiente').reduce((n, l) => n + Number(l.amount), 0);

  return (
    <>
      <PageTitle title="POS Cobros" />
      <p className="-mt-4 mb-8 max-w-2xl text-[15px] text-tinta-700">
        Crea un link de pago de Recurrente para cualquier cobro fuera de la tienda: colaboraciones, ventas por WhatsApp o servicios.
      </p>

      <Card title="Nuevo cobro"><PosForm /></Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-beige-100 bg-white p-5">
          <p className="font-serif text-[30px] leading-none text-ciruela-800">{formatGTQ(paidTotal)}</p>
          <p className="mt-2 text-[14px] text-tinta-700">Cobrado (últimos 100 links)</p>
        </div>
        <div className="rounded-2xl border border-beige-100 bg-white p-5">
          <p className="font-serif text-[30px] leading-none text-ciruela-800">{formatGTQ(pendingTotal)}</p>
          <p className="mt-2 text-[14px] text-tinta-700">Pendiente de pago</p>
        </div>
      </div>

      <Card title="Historial" className="mt-6">
        {links.length === 0 ? (
          <p className="text-tinta-700">Todavía no hay cobros. Crea el primero arriba.</p>
        ) : (
          <ul className="divide-y divide-beige-100">
            {links.map((l) => (
              <li key={l.id} className="py-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="font-serif text-[22px] text-ciruela-800">{formatGTQ(Number(l.amount))}</span>
                  <span className="font-medium">{l.concept}</span>
                  <StatusPill status={l.status} />
                  <span className="ml-auto text-[13px] text-tinta-700/70">{formatDate(l.created_at)}</span>
                </div>
                <p className="mt-1 text-[14px] text-tinta-700">
                  {[l.customer_name, l.customer_phone, l.note].filter(Boolean).join(' · ') || 'Sin datos de la clienta'}
                  {l.paid_at && <> · Pagado el {formatDate(l.paid_at)}</>}
                </p>
                {l.status === 'pendiente' && l.checkout_url && (
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <PosShare url={l.checkout_url} concept={l.concept} amount={Number(l.amount)} name={l.customer_name} phone={l.customer_phone} compact />
                    <form action={verifyPaymentLink.bind(null, l.id)}><SubmitButton className="text-[13px] text-ciruela-700 hover:underline" pendingText="Verificando…">Verificar pago</SubmitButton></form>
                    <form action={cancelPaymentLink.bind(null, l.id)}><ConfirmButton message="¿Marcar este cobro como cancelado? El link de Recurrente seguirá existiendo, pero aquí quedará como cancelado." className="text-[13px] text-rosa-700 hover:underline">Cancelar</ConfirmButton></form>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
