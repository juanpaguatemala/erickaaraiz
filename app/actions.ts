'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { getSettings } from '@/lib/data';
import { orderTotals } from '@/lib/pricing';
import { METHOD_LABEL, shippingCents } from '@/lib/shipping';
import { transferDiscountCents, transferEnabled } from '@/lib/payments';
import { parseSemillaProducts, semillaTotals, SIZE_LABEL } from '@/lib/semilla';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { createCheckout, recurrenteConfigured } from '@/lib/recurrente';
import { siteUrl } from '@/lib/site';
import { serviceClient } from '@/lib/supabase/admin';

export interface FormState {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
}

const fieldErrors = (e: z.ZodError) =>
  Object.fromEntries(e.issues.map((i) => [String(i.path[0]), i.message]));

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

const checkoutSchema = z
  .object({
    items: z.array(z.object({ productId: z.string().uuid(), quantity: z.number().int().min(1).max(20) })).min(1).max(50),
    delivery: z.enum(['recoger', 'forza', 'cargo']),
    payment: z.enum(['tarjeta', 'transferencia']).default('tarjeta'),
    customer: z.object({
      customer_name: z.string().trim().min(3, 'Escribe tu nombre completo.').max(120),
      email,
      phone: z.string().trim().min(8, 'Escribe un teléfono de 8 dígitos.').max(30).regex(/^[\d\s+()-]+$/, 'Usa solo números.'),
      address: z.string().trim().max(300).optional().default(''),
      department: z.string().trim().max(60).optional().default(''),
      municipality: z.string().trim().max(80).optional().default(''),
      notes: z.string().trim().max(500).optional().default(''),
    }),
  })
  .superRefine((v, ctx) => {
    if (v.delivery === 'recoger') return;
    if (v.customer.address.length < 8) ctx.addIssue({ code: 'custom', path: ['customer', 'address'], message: 'Escribe la dirección de entrega.' });
    if (v.customer.department.length < 3) ctx.addIssue({ code: 'custom', path: ['customer', 'department'], message: 'Elige el departamento.' });
    if (v.customer.municipality.length < 2) ctx.addIssue({ code: 'custom', path: ['customer', 'municipality'], message: 'Escribe el municipio.' });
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

  const { items, customer, delivery, payment } = parsed.data;
  const db = serviceClient();
  const settings = await getSettings();
  const byTransfer = payment === 'transferencia';
  if (byTransfer && !transferEnabled(settings.payments)) return { ok: false, message: 'El pago por transferencia no está disponible. Elige pagar con tarjeta.' };
  if (!byTransfer && !recurrenteConfigured()) return { ok: false, message: 'Los pagos en línea aún no están activos. Escríbeme por WhatsApp para completar tu pedido.' };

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
  const priced = lines.map((l) => ({
    providerPrice: Number(l.product.provider_price),
    fixedPrice: l.product.sale_price == null ? null : Number(l.product.sale_price),
    quantity: l.quantity,
  }));
  const subtotalCents = Math.round(orderTotals(priced, settings.commerce, 0).subtotal * 100);
  const shipCents = shippingCents(delivery, customer.department, subtotalCents, settings.shipping);
  if (shipCents === null) return { ok: false, message: 'Esa opción de entrega no está disponible. Elige otra.' };
  const totals = orderTotals(priced, settings.commerce, shipCents);
  const isPickup = delivery === 'recoger';
  const discount = byTransfer ? transferDiscountCents(subtotalCents, settings.payments.transferDiscount) / 100 : 0;
  const total = Math.round((totals.total - discount) * 100) / 100;

  const { data: order, error: orderErr } = await db
    .from('orders')
    .insert({
      customer_name: customer.customer_name,
      email: customer.email,
      phone: customer.phone,
      address: isPickup ? null : customer.address,
      department: isPickup ? null : customer.department,
      municipality: isPickup ? null : customer.municipality,
      notes: customer.notes || null,
      delivery_method: delivery,
      payment_method: payment,
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      discount,
      total,
    })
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

  // Transferencia: el pedido queda pendiente y se muestran las cuentas para pagar.
  if (byTransfer) return { ok: true, url: `/pago/transferencia?pedido=${order.id}` };

  const site = await siteUrl();
  try {
    const checkoutItems = lines.map((l, idx) => ({
      name: l.product.name.slice(0, 120),
      amount_in_cents: Math.round(totals.lines[idx].unitPrice * 100),
      quantity: l.quantity,
      ...(l.product.images?.[0] ? { image_url: l.product.images[0] as string } : {}),
    }));
    if (totals.shipping > 0) checkoutItems.push({ name: METHOD_LABEL[delivery], amount_in_cents: Math.round(totals.shipping * 100), quantity: 1 });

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

/* ------------------------------------------------------------------ */
/* Semilla Mía                                                         */
/* ------------------------------------------------------------------ */

const semillaSchema = z
  .object({
    items: z
      .array(z.object({ productId: z.string().min(1).max(80), size: z.enum(['oz4', 'lb']), quantity: z.number().int().min(1).max(200) }))
      .min(1, 'Elige al menos un producto.')
      .max(60),
    delivery: z.enum(['recoger', 'forza', 'cargo']),
    payment: z.enum(['tarjeta', 'transferencia']),
    customer: z.object({
      customer_name: z.string().trim().min(3, 'Escribe tu nombre completo.').max(120),
      email,
      phone: z.string().trim().min(8, 'Escribe un teléfono de 8 dígitos.').max(30).regex(/^[\d\s+()-]+$/, 'Usa solo números.'),
      address: z.string().trim().max(300).optional().default(''),
      department: z.string().trim().max(60).optional().default(''),
      municipality: z.string().trim().max(80).optional().default(''),
      notes: z.string().trim().max(500).optional().default(''),
    }),
  })
  .superRefine((v, ctx) => {
    if (v.delivery === 'recoger') return;
    if (v.customer.address.length < 8) ctx.addIssue({ code: 'custom', path: ['customer', 'address'], message: 'Escribe la dirección de entrega.' });
    if (v.customer.department.length < 3) ctx.addIssue({ code: 'custom', path: ['customer', 'department'], message: 'Elige el departamento.' });
    if (v.customer.municipality.length < 2) ctx.addIssue({ code: 'custom', path: ['customer', 'municipality'], message: 'Escribe el municipio.' });
  });

export type SemillaInput = z.input<typeof semillaSchema>;

/** Crea un pedido de Semilla Mía. Precios y mínimo se calculan siempre en el servidor. */
export async function startSemillaOrder(input: SemillaInput): Promise<CheckoutResult> {
  const parsed = semillaSchema.safeParse(input);
  if (!parsed.success) {
    const errors = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[i.path.length - 1]), i.message]));
    return { ok: false, message: parsed.error.issues[0]?.path[0] === 'items' ? 'Elige al menos un producto.' : 'Revisa tus datos.', errors };
  }
  const limited = await guard('semilla', 8);
  if (limited) return { ok: false, message: limited };

  const { items, customer, delivery, payment } = parsed.data;
  const settings = await getSettings();
  const cfg = settings.semilla;
  if (cfg.enabled === 'no') return { ok: false, message: 'Los pedidos de Semilla Mía están pausados por ahora.' };
  const byCard = payment === 'tarjeta';
  if (byCard && !recurrenteConfigured()) return { ok: false, message: 'El pago con tarjeta no está disponible. Elige transferencia.' };
  if (!byCard && !transferEnabled(settings.payments)) return { ok: false, message: 'El pago por transferencia no está disponible. Elige tarjeta.' };

  const products = parseSemillaProducts(cfg.products);
  const base = semillaTotals(products, items, cfg.cardSurcharge);
  if (base.lines.length !== items.length) return { ok: false, message: 'Algunos productos cambiaron. Recarga la página e intenta de nuevo.' };
  const minCents = Math.round(cfg.minOrder * 100);
  if (base.subtotalCents < minCents) return { ok: false, message: `El pedido mínimo es de Q${cfg.minOrder.toFixed(2)} en productos.` };

  const shipC = shippingCents(delivery, customer.department, base.subtotalCents, settings.shipping);
  if (shipC === null) return { ok: false, message: 'Esa opción de entrega no está disponible. Elige otra.' };
  const totals = semillaTotals(products, items, cfg.cardSurcharge, shipC, byCard);
  const isPickup = delivery === 'recoger';
  const totalCents = totals.subtotalCents + shipC + totals.surchargeCents;

  const db = serviceClient();
  const { data: order, error: orderErr } = await db
    .from('orders')
    .insert({
      store: 'semilla',
      customer_name: customer.customer_name,
      email: customer.email,
      phone: customer.phone,
      address: isPickup ? null : customer.address,
      department: isPickup ? null : customer.department,
      municipality: isPickup ? null : customer.municipality,
      notes: customer.notes || null,
      delivery_method: delivery,
      payment_method: payment,
      subtotal: totals.subtotalCents / 100,
      shipping: shipC / 100,
      surcharge: totals.surchargeCents / 100,
      discount: 0,
      total: totalCents / 100,
    })
    .select('id, order_number')
    .single();
  if (orderErr || !order) {
    console.error('[semilla pedido]', orderErr);
    return { ok: false, message: 'No se pudo crear el pedido. Intenta de nuevo.' };
  }

  const { error: itemsErr } = await db.from('order_items').insert(
    totals.lines.map((l) => ({
      order_id: order.id,
      product_id: null,
      product_name: `Semilla Mía – ${l.product.name} (${SIZE_LABEL[l.size]})`,
      provider_url: null,
      provider_price: 0,
      unit_price: l.unitCents / 100,
      quantity: l.quantity,
      line_total: l.lineCents / 100,
    })),
  );
  if (itemsErr) {
    console.error('[semilla items]', itemsErr);
    await db.from('orders').delete().eq('id', order.id);
    return { ok: false, message: 'No se pudo crear el pedido. Intenta de nuevo.' };
  }

  if (!byCard) return { ok: true, url: `/pago/transferencia?pedido=${order.id}&tienda=semilla` };

  const site = await siteUrl();
  try {
    const checkoutItems: { name: string; amount_in_cents: number; quantity: number }[] = totals.lines.map((l) => ({
      name: `${l.product.name} (${SIZE_LABEL[l.size]})`.slice(0, 120),
      amount_in_cents: l.unitCents,
      quantity: l.quantity,
    }));
    if (shipC > 0) checkoutItems.push({ name: METHOD_LABEL[delivery], amount_in_cents: shipC, quantity: 1 });
    if (totals.surchargeCents > 0) checkoutItems.push({ name: `Cargo por pago con tarjeta (${cfg.cardSurcharge} %)`, amount_in_cents: totals.surchargeCents, quantity: 1 });
    const checkout = await createCheckout({
      items: checkoutItems,
      successUrl: `${site}/checkout/exito?pedido=${order.id}&tienda=semilla`,
      cancelUrl: `${site}/semilla-mia?cancelado=1`,
      metadata: { order_id: order.id, order_number: String(order.order_number), store: 'semilla' },
    });
    await db.from('orders').update({ recurrente_checkout_id: checkout.id || null }).eq('id', order.id);
    return { ok: true, url: checkout.checkoutUrl };
  } catch (e) {
    console.error('[semilla recurrente]', e);
    await db.from('orders').update({ status: 'fallido' }).eq('id', order.id);
    return { ok: false, message: 'No se pudo abrir la página de pago. Intenta de nuevo o elige transferencia.' };
  }
}
