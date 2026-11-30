import 'server-only';
import { serviceClient } from './supabase/admin';
import { getCheckoutStatus } from './recurrente';

/** Marca un pedido como pagado (idempotente). */
export async function markOrderPaid(orderId: string, paymentId: string | null) {
  await serviceClient()
    .from('orders')
    .update({ status: 'pagado', paid_at: new Date().toISOString(), recurrente_payment_id: paymentId })
    .eq('id', orderId)
    .in('status', ['pendiente', 'fallido']);
}

/** Si el webhook aún no llegó, consulta a Recurrente directamente. */
export async function reconcileOrder(orderId: string) {
  const db = serviceClient();
  const { data: order } = await db.from('orders').select('id, order_number, status, total, recurrente_checkout_id').eq('id', orderId).maybeSingle();
  if (!order) return null;
  if (order.status === 'pendiente' && order.recurrente_checkout_id) {
    const remote = await getCheckoutStatus(order.recurrente_checkout_id).catch(() => null);
    if (remote?.status === 'paid') {
      await markOrderPaid(order.id, remote.paymentId);
      return { ...order, status: 'pagado' };
    }
  }
  return order;
}
