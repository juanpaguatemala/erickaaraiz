'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { getSettings } from '@/lib/data';
import { orderTotals } from '@/lib/pricing';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { createCheckout, recurrenteConfigured } from '@/lib/recurrente';
import { serviceClient } from '@/lib/supabase/admin';

export interface FormState {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
}

const fieldErrors = (e: z.ZodError) =>
  Object.fromEntries(e.issues.map((i) => [String(i.path[0]), i.message]));

/** Dirección pública del sitio: la variable si existe; si no, el dominio desde el que llegó la clienta. */
async function siteUrl(): Promise<string> {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv && !/localhost|127\.0\.0\.1/.test(fromEnv)) return fromEnv.replace(/\/$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  if (host) {
    const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
    return `${proto}://${host}`;
  }
  return 'http://localhost:3000';
}

async function guard(bucket: string, limit = 5): Promise<string | null> {
  const ip = clientIp(await headers());
  const r = rateLimit(`${bucket}:${ip}`, limit, 10 * 60_000);
  return r.ok ? null : `Enviaste varios formularios seguidos. Intenta de nuevo en ${Math.ceil(r.retryAfter / 60)} minutos.`;
}

const email = z.string().trim().email('Escribe un correo válido.').max(160);
const phone = z.string().trim().max(30).regex(/^[\d\s+()-]*$/, 'Usa solo números.');

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Escribe tu nombre.').max(120),
  email,
  phone: phone.optional().default(''),
  message: z.string().trim().min(5, 'Escribe tu mensaje.').max(3000),
});

export async function submitContact(_prev: FormState, fd: FormData): Promise<FormState> {
  if (fd.get('sitio_web')) return { ok: true, message: 'Gracias, tu mensaje fue enviado.' }; // trampa anti-spam
  const parsed = contactSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: 'Revisa los campos marcados.', errors: fieldErrors(parsed.error) };
  const limited = await guard('contacto');
  if (limited) return { ok: false, message: limited };
  try {
    const { error } = await serviceClient().from('contact_messages').insert({ ...parsed.data, phone: parsed.data.phone || null });
    if (error) throw error;
    return { ok: true, message: 'Gracias, tu mensaje fue enviado. Te responderé pronto.' };
  } catch (e) {
    console.error('[contacto]', e);
    return { ok: false, message: 'No se pudo enviar el mensaje. Intenta de nuevo o escríbeme por WhatsApp.' };
  }
}

const brandSchema = z.object({
  company_name: z.string().trim().min(2, 'Escribe el nombre de la empresa.').max(160),
  contact_name: z.string().trim().min(2, 'Escribe el nombre del contacto.').max(120),
  email,
  phone: phone.optional().default(''),
  collaboration_type: z.string().trim().max(120).optional().default(''),
  budget: z.string().trim().max(80).optional().default(''),
  description: z.string().trim().min(10, 'Cuéntame un poco más de la campaña.').max(4000),
});

export async function submitBrandInquiry(_prev: FormState, fd: FormData): Promise<FormState> {
  if (fd.get('sitio_web')) return { ok: true, message: 'Gracias, recibí tu propuesta.' };
  const parsed = brandSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: 'Revisa los campos marcados.', errors: fieldErrors(parsed.error) };
  const limited = await guard('marcas');
  if (limited) return { ok: false, message: limited };
  try {
    const d = parsed.data;
    const { error } = await serviceClient().from('brand_inquiries').insert({
      ...d,
      phone: d.phone || null,
      collaboration_type: d.collaboration_type || null,
      budget: d.budget || null,
    });
    if (error) throw error;
    return { ok: true, message: 'Gracias, recibí tu propuesta. Te contactaré para conversar los detalles.' };
  } catch (e) {
    console.error('[marcas]', e);
    return { ok: false, message: 'No se pudo enviar la propuesta. Intenta de nuevo en unos minutos.' };
  }
}

/* ------------------------------------------------------------------ */
/* Pago                                                                */
/* ------------------------------------------------------------------ */

const checkoutSchema = z.object({
  items: z.array(z.object({ productId: z.string().uuid(), quantity: z.number().int().min(1).max(20) })).min(1).max(50),
  customer: z.object({
    customer_name: z.string().trim().min(3, 'Escribe tu nombre completo.').max(120),
    email,
    phone: z.string().trim().min(8, 'Escribe un teléfono de 8 dígitos.').max(30).regex(/^[\d\s+()-]+$/, 'Usa solo números.'),
    address: z.string().trim().min(8, 'Escribe la dirección de entrega.').max(300),
    department: z.string().trim().min(3, 'Elige el departamento.').max(60),
    municipality: z.string().trim().min(2, 'Escribe el municipio.').max(80),
    notes: z.string().trim().max(500).optional().default(''),
  }),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutResult = { ok: true; url: string } | { ok: false; message: string; errors?: Record<string, string>; removed?: string[] };

export async function startCheckout(input: CheckoutInput): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const errors = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[i.path.length - 1]), i.message]));
    return { ok: false, message: 'Revisa los datos de entrega.', errors };
  }
  const limited = await guard('pago', 8);
  if (limited) return { ok: false, message: limited };
  if (!recurrenteConfigured()) return { ok: false, message: 'Los pagos en línea aún no están activos. Escríbeme por WhatsApp para completar tu pedido.' };

  const { items, customer } = parsed.data;
  const db = serviceClient();
  const settings = await getSettings();

  // Precios SIEMPRE desde la base de datos, nunca desde el navegador.
  const { data: products, error } = await db
    .from('products')
    .select('id, name, provider_price, sale_price, provider_url, images, availability, active')
    .in('id', items.map((i) => i.productId));
  if (error) return { ok: false, message: 'No se pudo verificar el carrito. Intenta de nuevo.' };

  const byId = new Map((products ?? []).map((p) => [p.id as string, p]));
  const removed = items.filter((i) => {
    const p = byId.get(i.productId);
    return !p || !p.active || p.availability === 'agotado';
  });
  if (removed.length) {
    return {
      ok: false,
      message: 'Algunos productos ya no están disponibles. Quítalos del carrito para continuar.',
      removed: removed.map((r) => r.productId),
    };
  }

  const lines = items.map((i) => ({ ...i, product: byId.get(i.productId)! }));
  const totals = orderTotals(
    lines.map((l) => ({
      providerPrice: Number(l.product.provider_price),
      fixedPrice: l.product.sale_price == null ? null : Number(l.product.sale_price),
      quantity: l.quantity,
    })),
    settings.commerce,
  );

  const { data: order, error: orderErr } = await db
    .from('orders')
    .insert({ ...customer, notes: customer.notes || null, subtotal: totals.subtotal, shipping: totals.shipping, total: totals.total })
    .select('id, order_number')
    .single();
  if (orderErr || !order) {
    console.error('[pedido]', orderErr);
    return { ok: false, message: 'No se pudo crear el pedido. Intenta de nuevo.' };
  }

  const { error: itemsErr } = await db.from('order_items').insert(
    lines.map((l, idx) => ({
      order_id: order.id,
      product_id: l.productId,
      product_name: l.product.name,
      provider_url: l.product.provider_url,
      provider_price: l.product.provider_price,
      unit_price: totals.lines[idx].unitPrice,
      quantity: l.quantity,
      line_total: totals.lines[idx].lineTotal,
    })),
  );
  if (itemsErr) {
    console.error('[pedido items]', itemsErr);
    await db.from('orders').delete().eq('id', order.id);
    return { ok: false, message: 'No se pudo crear el pedido. Intenta de nuevo.' };
  }

  const site = await siteUrl();
  try {
    const checkoutItems = lines.map((l, idx) => ({
      name: l.product.name.slice(0, 120),
      amount_in_cents: Math.round(totals.lines[idx].unitPrice * 100),
      quantity: l.quantity,
      ...(l.product.images?.[0] ? { image_url: l.product.images[0] as string } : {}),
    }));
    if (totals.shipping > 0) checkoutItems.push({ name: 'Envío a domicilio', amount_in_cents: Math.round(totals.shipping * 100), quantity: 1 });

    const checkout = await createCheckout({
      items: checkoutItems,
      successUrl: `${site}/checkout/exito?pedido=${order.id}`,
      cancelUrl: `${site}/checkout/cancelado?pedido=${order.id}`,
      metadata: { order_id: order.id, order_number: String(order.order_number) },
    });
    await db.from('orders').update({ recurrente_checkout_id: checkout.id || null }).eq('id', order.id);
    return { ok: true, url: checkout.checkoutUrl };
  } catch (e) {
    console.error('[recurrente]', e);
    await db.from('orders').update({ status: 'fallido' }).eq('id', order.id);
    return { ok: false, message: 'No se pudo abrir la página de pago. Intenta de nuevo en unos minutos.' };
  }
}
