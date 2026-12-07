'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { importCatalogRows, type ImportSummary } from '@/lib/catalog-import';
import { parseCatalogCsv, parsePrice } from '@/lib/csv';
import { slugify } from '@/lib/format';
import { reconcileLink } from '@/lib/payment-links';
import { createCheckout, recurrenteConfigured } from '@/lib/recurrente';
import { siteUrl } from '@/lib/site';
import { DEFAULT_SETTINGS, type SettingsKey, SETTINGS_KEYS } from '@/lib/settings';

const refreshSite = () => revalidatePath('/', 'layout');
const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();

export async function signOut() {
  const { db } = await requireAdmin();
  await db.auth.signOut();
  redirect('/admin/login');
}

/* ---------------- Contenido ---------------- */

export async function saveSettings(key: SettingsKey, fd: FormData) {
  if (!SETTINGS_KEYS.includes(key)) throw new Error('Sección desconocida');
  const { db } = await requireAdmin();
  const template = DEFAULT_SETTINGS[key] as unknown as Record<string, unknown>;
  const value: Record<string, unknown> = {};
  for (const field of Object.keys(template)) {
    const raw = str(fd, field);
    value[field] = typeof template[field] === 'number' ? Number(raw.replace(',', '.')) || 0 : raw;
  }
  if (key === 'semilla') {
    value.enabled = fd.get('enabled') === 'on' ? 'si' : 'no';
    value.minOrder = Math.min(10000, Math.max(0, Number(value.minOrder) || 0));
    value.cardSurcharge = Math.min(20, Math.max(0, Number(value.cardSurcharge) || 0));
    value.products = String(value.products ?? '').slice(0, 5000);
    value.kitsEnabled = fd.get('kitsEnabled') === 'on' ? 'si' : 'no';
    value.kits = String(value.kits ?? '').slice(0, 5000);
  }
  if (key === 'payments') {
    value.transferEnabled = fd.get('transferEnabled') === 'on' ? 'si' : 'no';
    value.transferDiscount = Math.min(50, Math.max(0, Number(value.transferDiscount) || 0));
    value.whatsapp = String(value.whatsapp ?? '').replace(/\D/g, '');
  }
  if (key === 'shipping') {
    for (const f of ['pickupEnabled', 'forzaEnabled', 'cargoEnabled']) value[f] = fd.get(f) === 'on' ? 'si' : 'no';
    for (const f of ['forzaCapital', 'forzaDepartamentos', 'cargoCapital', 'cargoDepartamentos', 'freeShippingFrom']) {
      value[f] = Math.min(5000, Math.max(0, Number(value[f]) || 0));
    }
  }
  if (key === 'commerce') {
    value.markupPercent = Math.min(300, Math.max(0, Number(value.markupPercent)));
    value.shippingFee = Math.min(1000, Math.max(0, Number(value.shippingFee)));
    value.shippingMode = value.shippingMode === 'por_producto' ? 'por_producto' : 'por_pedido';
  }
  const { error } = await db.from('site_settings').upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  refreshSite();
  revalidatePath('/admin/contenido');
}

/* ---------------- Galería ---------------- */

export async function addPhotos(photos: { url: string; storage_path: string; category_id: number | null }[]) {
  const { db } = await requireAdmin();
  const { data: last } = await db.from('gallery_photos').select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
  let order = (last?.sort_order ?? 0) + 1;
  const { error } = await db.from('gallery_photos').insert(photos.map((p) => ({ ...p, sort_order: order++ })));
  if (error) throw new Error(error.message);
  refreshSite();
  revalidatePath('/admin/galeria');
}

export async function updatePhoto(id: string, fd: FormData) {
  const { db } = await requireAdmin();
  const cat = str(fd, 'category_id');
  const { error } = await db
    .from('gallery_photos')
    .update({ caption: str(fd, 'caption') || null, alt: str(fd, 'alt') || null, category_id: cat ? Number(cat) : null, featured: fd.get('featured') === 'on' })
    .eq('id', id);
  if (error) throw new Error(error.message);
  refreshSite();
  revalidatePath('/admin/galeria');
}

export async function deletePhoto(id: string) {
  const { db } = await requireAdmin();
  const { data } = await db.from('gallery_photos').select('storage_path').eq('id', id).single();
  if (data?.storage_path) await db.storage.from('media').remove([data.storage_path]);
  await db.from('gallery_photos').delete().eq('id', id);
  refreshSite();
  revalidatePath('/admin/galeria');
}

/** Mueve un elemento una posición arriba o abajo dentro de su tabla ordenable. */
export async function moveItem(table: 'gallery_photos' | 'collaboration_services' | 'portfolio_items', id: string, dir: -1 | 1) {
  const { db } = await requireAdmin();
  const { data: rows } = await db.from(table).select('id, sort_order').order('sort_order').order('id');
  if (!rows) return;
  const i = rows.findIndex((r) => r.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= rows.length) return;
  [rows[i], rows[j]] = [rows[j], rows[i]];
  await Promise.all(rows.map((r, idx) => (r.sort_order === idx + 1 ? null : db.from(table).update({ sort_order: idx + 1 }).eq('id', r.id))));
  refreshSite();
  revalidatePath('/admin', 'layout');
}

/* ---------------- Colaboraciones ---------------- */

export async function saveService(id: string | null, fd: FormData) {
  const { db } = await requireAdmin();
  const rec = { title: str(fd, 'title'), description: str(fd, 'description') || null, active: fd.get('active') === 'on' };
  if (!rec.title) throw new Error('El servicio necesita un nombre.');
  const { error } = id
    ? await db.from('collaboration_services').update(rec).eq('id', id)
    : await db.from('collaboration_services').insert({ ...rec, active: true, sort_order: 999 });
  if (error) throw new Error(error.message);
  refreshSite();
  revalidatePath('/admin/colaboraciones');
}

export async function deleteService(id: string) {
  const { db } = await requireAdmin();
  await db.from('collaboration_services').delete().eq('id', id);
  refreshSite();
  revalidatePath('/admin/colaboraciones');
}

export async function savePortfolio(id: string | null, fd: FormData) {
  const { db } = await requireAdmin();
  const type = str(fd, 'media_type');
  const rec = {
    brand_name: str(fd, 'brand_name'),
    logo_url: str(fd, 'logo_url') || null,
    media_type: ['image', 'video', 'link'].includes(type) ? type : 'image',
    media_url: str(fd, 'media_url') || null,
    link_url: str(fd, 'link_url') || null,
    description: str(fd, 'description') || null,
    published: fd.get('published') === 'on',
  };
  if (!rec.brand_name) throw new Error('Escribe el nombre de la marca.');
  const { error } = id ? await db.from('portfolio_items').update(rec).eq('id', id) : await db.from('portfolio_items').insert({ ...rec, sort_order: 999 });
  if (error) throw new Error(error.message);
  refreshSite();
  revalidatePath('/admin/colaboraciones');
}

export async function deletePortfolio(id: string) {
  const { db } = await requireAdmin();
  await db.from('portfolio_items').delete().eq('id', id);
  refreshSite();
  revalidatePath('/admin/colaboraciones');
}

/* ---------------- Productos ---------------- */

export async function saveProduct(id: string | null, fd: FormData) {
  const { db } = await requireAdmin();
  const name = str(fd, 'name');
  const price = parsePrice(str(fd, 'provider_price'));
  if (!name) throw new Error('El producto necesita un nombre.');
  if (price === null) throw new Error('Precio del proveedor inválido.');
  const fixedRaw = str(fd, 'sale_price');
  const fixed = fixedRaw ? parsePrice(fixedRaw) : null;
  if (fixedRaw && (fixed === null || fixed < 5)) throw new Error('El precio final debe ser de al menos Q5.00 (mínimo de Recurrente).');
  const providerId = str(fd, 'provider_product_id') || `manual-${Date.now()}`;
  const stockRaw = str(fd, 'stock');
  const availability = str(fd, 'availability');
  const cat = str(fd, 'category_id');
  const rec = {
    provider_product_id: providerId,
    name,
    description: str(fd, 'description') || null,
    provider_price: price,
    sale_price: fixed,
    availability: ['disponible', 'agotado', 'consultar'].includes(availability) ? availability : 'disponible',
    stock: stockRaw ? Math.max(0, Math.trunc(Number(stockRaw))) : null,
    category_id: cat ? Number(cat) : null,
    provider_url: str(fd, 'provider_url') || null,
    images: str(fd, 'images').split('\n').map((s) => s.trim()).filter((s) => /^https?:\/\//.test(s)),
    active: fd.get('active') === 'on',
  };
  const { error } = id
    ? await db.from('products').update(rec).eq('id', id)
    : await db.from('products').insert({ ...rec, slug: `${slugify(name) || 'producto'}-${slugify(providerId)}`.slice(0, 120) });
  if (error) throw new Error(error.code === '23505' ? 'Ya existe un producto con ese identificador del proveedor.' : error.message);
  refreshSite();
  redirect('/admin/productos?guardado=1');
}

export async function deleteProduct(id: string) {
  const { db } = await requireAdmin();
  const { error } = await db.from('products').delete().eq('id', id);
  if (error) {
    // Si tiene pedidos asociados, mejor ocultarlo
    await db.from('products').update({ active: false, featured_rank: null }).eq('id', id);
  }
  refreshSite();
  redirect('/admin/productos');
}

/** Elimina varios productos a la vez desde la lista. Los pedidos anteriores conservan el nombre y el precio. */
export async function deleteProducts(ids: string[]): Promise<{ ok: boolean; deleted: number; message?: string }> {
  const { db } = await requireAdmin();
  const clean = [...new Set(ids)].filter((id) => /^[0-9a-f-]{36}$/i.test(id)).slice(0, 1000);
  if (!clean.length) return { ok: false, deleted: 0, message: 'No seleccionaste productos.' };
  const { error, count } = await db.from('products').delete({ count: 'exact' }).in('id', clean);
  if (error) return { ok: false, deleted: 0, message: 'No se pudieron eliminar. Intenta de nuevo.' };
  refreshSite();
  revalidatePath('/admin/productos');
  return { ok: true, deleted: count ?? clean.length };
}

/** Cambio rápido desde la lista: precio final (vacío = usar el recargo) y/o categoría. */
export async function quickUpdateProduct(
  id: string,
  patch: { salePrice?: string; categoryId?: string },
): Promise<{ ok: boolean; message?: string }> {
  const { db } = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, message: 'Producto no válido.' };
  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.salePrice !== undefined) {
    const raw = patch.salePrice.trim().replace(/[Qq\s]/g, '').replace(',', '.');
    if (raw === '') update.sale_price = null;
    else {
      const n = Math.round(Number(raw) * 100) / 100;
      if (!Number.isFinite(n) || n < 5) return { ok: false, message: 'El precio final debe ser de Q5 o más.' };
      if (n > 100000) return { ok: false, message: 'Ese precio es demasiado alto.' };
      update.sale_price = n;
    }
  }
  if (patch.categoryId !== undefined) update.category_id = patch.categoryId ? Number(patch.categoryId) : null;
  const { error } = await db.from('products').update(update).eq('id', id);
  if (error) return { ok: false, message: 'No se pudo guardar. Intenta de nuevo.' };
  refreshSite();
  revalidatePath('/admin/productos');
  return { ok: true };
}

/** Asigna la posición 1..6 en "Los favoritos del momento" (null = quitar). */
export async function setFeatured(id: string, rank: number | null) {
  const { db } = await requireAdmin();
  if (rank !== null) {
    if (rank < 1 || rank > 6) throw new Error('Posición inválida');
    await db.from('products').update({ featured_rank: null }).eq('featured_rank', rank);
  }
  const { error } = await db.from('products').update({ featured_rank: rank }).eq('id', id);
  if (error) throw new Error(error.message);
  refreshSite();
  revalidatePath('/admin/productos');
}

export interface CsvImportState {
  done: boolean;
  summary?: ImportSummary;
  parseErrors?: string[];
  error?: string;
}

export async function importCsv(_prev: CsvImportState, fd: FormData): Promise<CsvImportState> {
  const { db } = await requireAdmin();
  const file = fd.get('file');
  if (!(file instanceof File) || file.size === 0) return { done: false, error: 'Elige un archivo CSV.' };
  if (file.size > 5 * 1024 * 1024) return { done: false, error: 'El archivo supera 5 MB. Divídelo en partes.' };
  const parsed = parseCatalogCsv(await file.text());
  if (!parsed.rows.length) return { done: true, parseErrors: parsed.errors.map((e) => e.message), error: 'No se encontró ninguna fila válida.' };
  const summary = await importCatalogRows(db, parsed.rows, 'comprayagt');
  refreshSite();
  revalidatePath('/admin/productos');
  return { done: true, summary, parseErrors: parsed.errors.slice(0, 50).map((e) => e.message) };
}

/* ---------------- Pedidos y mensajes ---------------- */

const ORDER_STATUS = ['pendiente', 'pagado', 'fallido', 'cancelado', 'enviado', 'entregado'];

export async function setOrderStatus(id: string, fd: FormData) {
  const { db } = await requireAdmin();
  const status = str(fd, 'status');
  if (!ORDER_STATUS.includes(status)) throw new Error('Estado inválido');
  await db.from('orders').update({ status }).eq('id', id);
  revalidatePath('/admin/pedidos');
}

export async function setInquiryStatus(id: string, fd: FormData) {
  const { db } = await requireAdmin();
  const status = str(fd, 'status');
  if (!['nuevo', 'en_conversacion', 'cerrado', 'descartado'].includes(status)) throw new Error('Estado inválido');
  await db.from('brand_inquiries').update({ status }).eq('id', id);
  revalidatePath('/admin/mensajes');
}

export async function toggleMessageRead(id: string, read: boolean) {
  const { db } = await requireAdmin();
  await db.from('contact_messages').update({ read }).eq('id', id);
  revalidatePath('/admin/mensajes');
}

/* ---------------- POS Cobros ---------------- */

export interface PosState {
  ok: boolean;
  message: string;
  link?: { id: string; url: string; concept: string; amount: number; customerName: string | null; customerPhone: string | null };
}

export async function createPaymentLink(_prev: PosState, fd: FormData): Promise<PosState> {
  const { db, user } = await requireAdmin();
  const concept = str(fd, 'concept').slice(0, 120);
  const amount = parsePrice(str(fd, 'amount'));
  const customerName = str(fd, 'customer_name').slice(0, 120) || null;
  const customerPhone = str(fd, 'customer_phone').replace(/[^\d+]/g, '').slice(0, 20) || null;
  const note = str(fd, 'note').slice(0, 500) || null;

  if (!concept) return { ok: false, message: 'Escribe el concepto del cobro.' };
  if (amount === null || amount < 5) return { ok: false, message: 'El monto debe ser de al menos Q5.00 (mínimo de Recurrente).' };
  if (amount > 100000) return { ok: false, message: 'El monto es demasiado alto. Revisa la cantidad.' };
  if (!recurrenteConfigured()) return { ok: false, message: 'Falta configurar la llave de Recurrente en Vercel.' };

  const { data: row, error } = await db
    .from('payment_links')
    .insert({ concept, amount, customer_name: customerName, customer_phone: customerPhone, note, created_by: user.email ?? null })
    .select('id')
    .single();
  if (error || !row) return { ok: false, message: `No se pudo guardar el cobro: ${error?.message ?? 'error desconocido'}` };

  const site = await siteUrl();
  try {
    const checkout = await createCheckout({
      items: [{ name: concept, amount_in_cents: Math.round(amount * 100), quantity: 1 }],
      successUrl: `${site}/pago/gracias?cobro=${row.id}`,
      cancelUrl: `${site}/pago/cancelado`,
      metadata: { payment_link_id: row.id },
    });
    await db.from('payment_links').update({ recurrente_checkout_id: checkout.id || null, checkout_url: checkout.checkoutUrl }).eq('id', row.id);
    revalidatePath('/admin/cobros');
    return {
      ok: true,
      message: 'Link de cobro creado.',
      link: { id: row.id, url: checkout.checkoutUrl, concept, amount, customerName, customerPhone },
    };
  } catch (e) {
    await db.from('payment_links').update({ status: 'fallido' }).eq('id', row.id);
    return { ok: false, message: `Recurrente no generó el link: ${e instanceof Error ? e.message : 'error'}` };
  }
}

export async function cancelPaymentLink(id: string) {
  const { db } = await requireAdmin();
  await db.from('payment_links').update({ status: 'cancelado' }).eq('id', id).eq('status', 'pendiente');
  revalidatePath('/admin/cobros');
}

export async function verifyPaymentLink(id: string) {
  await requireAdmin();
  await reconcileLink(id);
  revalidatePath('/admin/cobros');
}
