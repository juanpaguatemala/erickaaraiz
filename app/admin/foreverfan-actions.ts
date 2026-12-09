'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { serviceClient } from '@/lib/supabase/admin';
import { FF_SECTIONS, slugify, zonedToISO, type FFKind } from '@/lib/foreverfan';

const KINDS: FFKind[] = ['alerta', 'tip', 'curiosidad', 'historia'];
const str = (fd: FormData, k: string, max = 5000) => String(fd.get(k) ?? '').trim().slice(0, max);
const httpsOrNull = (v: string) => (/^https:\/\/\S+$/.test(v) ? v : null);

function refresh() {
  revalidatePath('/foreverfan', 'layout');
  revalidatePath('/admin/foreverfan', 'layout');
  revalidatePath('/sitemap.xml');
}

/** Crea o actualiza una publicación (alerta, tip, curiosidad o historia). */
export async function saveFFPost(fd: FormData) {
  const { db } = await requireAdmin();
  const id = str(fd, 'id', 40);
  const kind = str(fd, 'kind', 20) as FFKind;
  if (!KINDS.includes(kind)) throw new Error('Tipo no válido');
  const title = str(fd, 'title', 200);
  if (title.length < 2) throw new Error('El título es obligatorio');
  const tz = str(fd, 'event_tz', 60) || 'America/Guatemala';
  const evDate = str(fd, 'event_date', 10);
  const evTime = str(fd, 'event_time', 5) || '00:00';
  const pubDate = str(fd, 'publish_date', 10);
  const pubTime = str(fd, 'publish_time', 5) || '00:00';
  const expDate = str(fd, 'expires_date', 10);
  const expTime = str(fd, 'expires_time', 5) || '23:59';
  const row = {
    kind,
    title,
    slug: slugify(str(fd, 'slug', 120) || title) || `publicacion-${Date.now()}`,
    summary: str(fd, 'summary', 400) || null,
    body: str(fd, 'body', 20000) || null,
    image: str(fd, 'image', 500) || null,
    category: str(fd, 'category', 80) || null,
    priority: (['urgente', 'alta', 'normal'].includes(str(fd, 'priority')) ? str(fd, 'priority') : 'normal') as 'urgente' | 'alta' | 'normal',
    event_at: evDate ? zonedToISO(evDate, evTime, tz) : null,
    event_tz: tz,
    link_url: httpsOrNull(str(fd, 'link_url', 500)),
    link_label: str(fd, 'link_label', 60) || null,
    video_url: httpsOrNull(str(fd, 'video_url', 500)),
    status: (['borrador', 'publicado', 'oculto', 'archivado'].includes(str(fd, 'status')) ? str(fd, 'status') : 'borrador') as string,
    publish_at: pubDate ? zonedToISO(pubDate, pubTime, 'America/Guatemala') : new Date().toISOString(),
    expires_at: expDate ? zonedToISO(expDate, expTime, 'America/Guatemala') : null,
    updated_at: new Date().toISOString(),
  };
  const { error } = id ? await db.from('ff_posts').update(row).eq('id', id) : await db.from('ff_posts').insert(row);
  if (error) {
    if (error.code === '23505') redirect(`/admin/foreverfan/publicaciones?error=slug`);
    throw new Error(error.message);
  }
  refresh();
  redirect(`/admin/foreverfan/publicaciones?tipo=${kind}&ok=1`);
}

export async function setFFPostStatus(id: string, status: string) {
  const { db } = await requireAdmin();
  if (!['borrador', 'publicado', 'oculto', 'archivado'].includes(status)) return;
  await db.from('ff_posts').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
  refresh();
}

export async function deleteFFPost(id: string) {
  const { db } = await requireAdmin();
  await db.from('ff_posts').delete().eq('id', id);
  refresh();
}

/* ----------------------------- Recuerdos ----------------------------- */

/** Aprueba: copia las fotos del almacenamiento privado al público y publica el recuerdo. */
export async function approveFFMemory(id: string, featured = false) {
  await requireAdmin();
  const svc = serviceClient();
  const { data: m } = await svc.from('ff_memories').select('id, photos').eq('id', id).maybeSingle();
  if (!m) return;
  const urls: string[] = [];
  for (const p of (m.photos as string[]) ?? []) {
    if (/^https:\/\//.test(p)) {
      urls.push(p);
      continue;
    }
    const { data: blob } = await svc.storage.from('ff-privado').download(p);
    if (!blob) continue;
    const dest = `foreverfan/recuerdos/${id}/${p.split('/').pop()}`;
    const { error } = await svc.storage.from('media').upload(dest, blob, { upsert: true, contentType: blob.type || 'image/jpeg', cacheControl: '31536000' });
    if (error) continue;
    urls.push(svc.storage.from('media').getPublicUrl(dest).data.publicUrl);
    await svc.storage.from('ff-privado').remove([p]);
  }
  await svc.from('ff_memories').update({ status: 'aprobado', photos: urls, featured, reviewed_at: new Date().toISOString() }).eq('id', id);
  refresh();
}

export async function rejectFFMemory(id: string) {
  await requireAdmin();
  const svc = serviceClient();
  await svc.from('ff_memories').update({ status: 'rechazado', featured: false, reviewed_at: new Date().toISOString() }).eq('id', id);
  refresh();
}

/** Elimina el recuerdo y sus fotos (privadas o públicas). */
export async function deleteFFMemory(id: string) {
  await requireAdmin();
  const svc = serviceClient();
  const { data: m } = await svc.from('ff_memories').select('photos').eq('id', id).maybeSingle();
  const photos = ((m?.photos as string[]) ?? []);
  const priv = photos.filter((p) => !p.startsWith('https://'));
  if (priv.length) await svc.storage.from('ff-privado').remove(priv);
  const pub = photos.filter((p) => p.includes('/media/foreverfan/')).map((p) => p.split('/media/')[1]);
  if (pub.length) await svc.storage.from('media').remove(pub);
  await svc.from('ff_memories').delete().eq('id', id);
  refresh();
}

/* ----------------------------- Comunidad ----------------------------- */

export async function deleteFFMember(id: string) {
  const { db } = await requireAdmin();
  await db.from('ff_members').delete().eq('id', id);
  revalidatePath('/admin/foreverfan/comunidad');
}

/* ----------------------------- Ajustes ----------------------------- */

export async function saveFFSettings(fd: FormData) {
  const { db } = await requireAdmin();
  const valid = new Set<string>(FF_SECTIONS.map((s) => s.id));
  const order = str(fd, 'order', 500).split(',').map((x) => x.trim()).filter((x) => valid.has(x));
  const hidden = FF_SECTIONS.map((s) => s.id).filter((id) => fd.get(`show_${id}`) !== 'on');
  const { data: cur } = await db.from('site_settings').select('value').eq('key', 'foreverfan').maybeSingle();
  const value = {
    ...((cur?.value as Record<string, unknown>) ?? {}),
    enabled: fd.get('enabled') === 'on' ? 'si' : 'no',
    heroImage: str(fd, 'heroImage', 500) || '/foreverfan/portada.webp',
    heroImageMobile: str(fd, 'heroImageMobile', 500),
    tagline: str(fd, 'tagline', 200),
    intro: str(fd, 'intro', 400),
    eventDate: str(fd, 'eventDate', 10),
    eventTime: str(fd, 'eventTime', 5),
    eventTz: str(fd, 'eventTz', 60),
    eventCity: str(fd, 'eventCity', 80),
    eventVenue: str(fd, 'eventVenue', 120),
    order: [...new Set([...order, ...FF_SECTIONS.map((s) => s.id)])].join(','),
    hidden: hidden.join(','),
    prizeMode: fd.get('prizeMode') === 'oculto' ? 'oculto' : 'expectativa',
  };
  const { error } = await db.from('site_settings').upsert({ key: 'foreverfan', value, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  refresh();
  redirect('/admin/foreverfan/ajustes?ok=1');
}

/** Fan Essentials: guarda la selección de productos (ids en orden, máx. 12). */
export async function saveFFEssentials(fd: FormData) {
  const { db } = await requireAdmin();
  const ids = [...new Set(str(fd, 'ids', 2000).split(',').map((x) => x.trim()).filter((x) => /^[0-9a-f-]{36}$/i.test(x)))].slice(0, 12);
  const { data: cur } = await db.from('site_settings').select('value').eq('key', 'foreverfan').maybeSingle();
  const value = { ...((cur?.value as Record<string, unknown>) ?? {}), essentials: ids.join(',') };
  const { error } = await db.from('site_settings').upsert({ key: 'foreverfan', value, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  refresh();
  redirect('/admin/foreverfan/essentials?ok=1');
}
