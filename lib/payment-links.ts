import 'server-only';
import { getCheckoutStatus } from './recurrente';
import { serviceClient } from './supabase/admin';

export interface PaymentLink {
  id: string;
  concept: string;
  amount: number;
  customer_name: string | null;
  customer_phone: string | null;
  note: string | null;
  status: 'pendiente' | 'pagado' | 'fallido' | 'cancelado';
  recurrente_checkout_id: string | null;
  checkout_url: string | null;
  created_by: string | null;
  created_at: string;
  paid_at: string | null;
}

/** Marca un cobro como pagado (idempotente). */
export async function markLinkPaid(id: string, paymentId: string | null) {
  await serviceClient()
    .from('payment_links')
    .update({ status: 'pagado', paid_at: new Date().toISOString(), recurrente_payment_id: paymentId })
    .eq('id', id)
    .in('status', ['pendiente', 'fallido']);
}

/** Consulta a Recurrente si el webhook aún no llegó. */
export async function reconcileLink(id: string) {
  const db = serviceClient();
  const { data } = await db.from('payment_links').select('*').eq('id', id).maybeSingle();
  const link = data as PaymentLink | null;
  if (!link) return null;
  if (link.status === 'pendiente' && link.recurrente_checkout_id) {
    const remote = await getCheckoutStatus(link.recurrente_checkout_id).catch(() => null);
    if (remote?.status === 'paid') {
      await markLinkPaid(link.id, remote.paymentId);
      return { ...link, status: 'pagado' as const };
    }
  }
  return link;
}
