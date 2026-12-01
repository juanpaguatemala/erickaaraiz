import { NextResponse, type NextRequest } from 'next/server';
import { markOrderPaid } from '@/lib/orders';
import { markLinkPaid } from '@/lib/payment-links';
import { verifyWebhook } from '@/lib/recurrente';
import { serviceClient } from '@/lib/supabase/admin';

/**
 * Webhook de Recurrente. Configúralo en Recurrente apuntando a
 *   https://TU-DOMINIO/api/recurrente/webhook
 * con los eventos intent.succeeded e intent.failed (y payment_intent.* en cuentas antiguas).
 */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const secret = process.env.RECURRENTE_WEBHOOK_SECRET ?? '';
  if (!verifyWebhook(raw, req.headers, secret)) return NextResponse.json({ error: 'firma inválida' }, { status: 401 });

  const event = JSON.parse(raw) as {
    event_type?: string;
    id?: string;
    checkout?: { id?: string; metadata?: Record<string, string> };
    payment?: { id?: string };
    metadata?: Record<string, string>;
  };
  const db = serviceClient();

  // Idempotencia: Svix puede reenviar el mismo mensaje.
  const msgId = req.headers.get('svix-id') ?? req.headers.get('webhook-id') ?? '';
  const { error: dupErr } = await db.from('webhook_events').insert({ id: msgId, event_type: event.event_type ?? null });
  if (dupErr?.code === '23505') return NextResponse.json({ ok: true, duplicado: true });

  const type = event.event_type ?? '';
  const succeeded = type === 'intent.succeeded' || type === 'payment_intent.succeeded';
  const failed = type === 'intent.failed' || type === 'payment_intent.failed';
  if (!succeeded && !failed) return NextResponse.json({ ok: true, ignorado: type });

  const checkoutId = event.checkout?.id;
  const meta = { ...(event.metadata ?? {}), ...(event.checkout?.metadata ?? {}) };
  const paymentId = event.payment?.id ?? event.id ?? null;

  // 1) ¿Es un pedido de la tienda?
  let orderId = meta.order_id ?? null;
  if (!orderId && checkoutId) {
    const { data } = await db.from('orders').select('id').eq('recurrente_checkout_id', checkoutId).maybeSingle();
    orderId = data?.id ?? null;
  }
  if (orderId) {
    if (succeeded) await markOrderPaid(orderId, paymentId);
    else await db.from('orders').update({ status: 'fallido' }).eq('id', orderId).eq('status', 'pendiente');
    return NextResponse.json({ ok: true });
  }

  // 2) ¿Es un cobro del POS?
  let linkId = meta.payment_link_id ?? null;
  if (!linkId && checkoutId) {
    const { data } = await db.from('payment_links').select('id').eq('recurrente_checkout_id', checkoutId).maybeSingle();
    linkId = data?.id ?? null;
  }
  if (linkId) {
    if (succeeded) await markLinkPaid(linkId, paymentId);
    else await db.from('payment_links').update({ status: 'fallido' }).eq('id', linkId).eq('status', 'pendiente');
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true, ignorado: 'sin pedido ni cobro asociado' });
}
