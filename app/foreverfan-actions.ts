'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { serviceClient } from '@/lib/supabase/admin';
import { ffTrack } from '@/lib/foreverfan-data';
import { FF_INTERESTS } from '@/lib/foreverfan';

export interface FFFormState {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
}

async function guard(bucket: string, limit: number): Promise<string | null> {
  const ip = clientIp(await headers());
  const r = rateLimit(`ff:${bucket}:${ip}`, limit, 10 * 60_000);
  return r.ok ? null : `Enviaste varios formularios seguidos. Intenta de nuevo en ${Math.ceil(r.retryAfter / 60)} minutos.`;
}

const issuesToErrors = (issues: z.core.$ZodIssue[]) => Object.fromEntries(issues.map((i) => [String(i.path[0]), i.message]));
const yes = (v: FormDataEntryValue | null) => v === 'on' || v === 'si' || v === 'true';

/* ----------------------------- Comunidad ----------------------------- */

const memberSchema = z.object({
  full_name: z.string().trim().min(3, 'Escribe tu nombre completo.').max(120),
  email: z.string().trim().toLowerCase().email('Escribe un correo válido.').max(160),
  whatsapp: z.string().trim().max(30).regex(/^[\d\s+()-]*$/, 'Usa solo números.').optional().default(''),
  country: z.string().trim().max(60).optional().default(''),
  city: z.string().trim().max(80).optional().default(''),
  has_tickets: z.enum(['si', 'no', 'pendiente']).optional(),
});

export async function joinFFCommunity(_prev: FFFormState, fd: FormData): Promise<FFFormState> {
  if (fd.get('sitio_web')) return { ok: true, message: '¡Bienvenida a Forever Fan!' }; // trampa anti-spam
  const parsed = memberSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: 'Revisa los campos marcados.', errors: issuesToErrors(parsed.error.issues) };
  if (!yes(fd.get('privacy_consent'))) return { ok: false, message: 'Necesitamos tu autorización de privacidad para registrarte.', errors: { privacy_consent: 'Acepta la política de privacidad.' } };
  const limited = await guard('comunidad', 5);
  if (limited) return { ok: false, message: limited };

  const interests = fd.getAll('interests').map(String).filter((i) => FF_INTERESTS.includes(i));
  const row = {
    ...parsed.data,
    whatsapp: parsed.data.whatsapp || null,
    country: parsed.data.country || null,
    city: parsed.data.city || null,
    has_tickets: parsed.data.has_tickets ?? null,
    interests,
    wants_travel: yes(fd.get('wants_travel')),
    wants_gt_events: yes(fd.get('wants_gt_events')),
    privacy_consent: true,
    marketing_consent: yes(fd.get('marketing_consent')),
    source: String(fd.get('source') ?? 'portal').slice(0, 40),
  };
  const db = serviceClient();
  const { error } = await db.from('ff_members').insert(row);
  if (error?.code === '23505') {
    await db.from('ff_members').update({ ...row, updated_at: new Date().toISOString() }).ilike('email', row.email);
    return { ok: true, message: 'Ya eras parte de Forever Fan. Actualizamos tus datos. ¡Gracias!' };
  }
  if (error) {
    console.error('[ff comunidad]', error);
    return { ok: false, message: 'No se pudo completar tu registro. Intenta de nuevo.' };
  }
  await ffTrack('registro');
  return { ok: true, message: '¡Bienvenida a Forever Fan! Pronto tendrás noticias nuestras.' };
}

/* ----------------------------- Recuerdos ----------------------------- */

const IMG_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif' };

/** Crea enlaces firmados para subir hasta 4 fotos directo al almacenamiento privado. */
export async function ffMemoryUploadUrls(types: string[]): Promise<{ ok: true; uploads: { path: string; token: string }[] } | { ok: false; message: string }> {
  if (!Array.isArray(types) || types.length < 1 || types.length > 4) return { ok: false, message: 'Puedes subir de 1 a 4 fotografías.' };
  if (types.some((t) => !IMG_TYPES[t])) return { ok: false, message: 'Solo se aceptan fotografías JPG, PNG, WEBP o HEIC.' };
  const limited = await guard('fotos', 6);
  if (limited) return { ok: false, message: limited };
  const folder = `pendiente/${crypto.randomUUID()}`;
  const db = serviceClient();
  const uploads: { path: string; token: string }[] = [];
  for (const [i, t] of types.entries()) {
    const path = `${folder}/${i + 1}.${IMG_TYPES[t]}`;
    const { data, error } = await db.storage.from('ff-privado').createSignedUploadUrl(path);
    if (error || !data) return { ok: false, message: 'No se pudo preparar la subida. Intenta de nuevo.' };
    uploads.push({ path, token: data.token });
  }
  return { ok: true, uploads };
}

const memorySchema = z.object({
  name: z.string().trim().min(2, 'Escribe tu nombre.').max(80),
  email: z.string().trim().toLowerCase().email('Escribe un correo válido.').max(160),
  place: z.string().trim().max(80).optional().default(''),
  title: z.string().trim().min(3, 'Ponle un título a tu recuerdo.').max(120),
  story: z.string().trim().min(20, 'Cuéntanos un poco más (mínimo 20 caracteres).').max(3000),
});

export async function submitFFMemory(input: Record<string, unknown> & { photos: string[]; publish_consent: boolean; rights_consent: boolean; sitio_web?: string }): Promise<FFFormState> {
  if (input.sitio_web) return { ok: true, message: '¡Gracias por compartir tu recuerdo!' };
  const parsed = memorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: 'Revisa los campos marcados.', errors: issuesToErrors(parsed.error.issues) };
  if (!input.publish_consent || !input.rights_consent)
    return { ok: false, message: 'Necesitamos ambas autorizaciones para revisar tu recuerdo.', errors: { consents: 'Marca las dos autorizaciones.' } };
  const photos = (Array.isArray(input.photos) ? input.photos : []).map(String);
  const folders = new Set(photos.map((p) => p.split('/').slice(0, 2).join('/')));
  if (photos.length > 4 || photos.some((p) => !/^pendiente\/[0-9a-f-]{36}\/[1-4]\.(jpg|png|webp|heic|heif)$/.test(p)) || folders.size > 1)
    return { ok: false, message: 'Las fotografías no son válidas. Vuelve a seleccionarlas.' };
  const limited = await guard('recuerdo', 4);
  if (limited) return { ok: false, message: limited };

  const { error } = await serviceClient().from('ff_memories').insert({ ...parsed.data, place: parsed.data.place || null, photos, publish_consent: true, rights_consent: true });
  if (error) {
    console.error('[ff recuerdo]', error);
    return { ok: false, message: 'No se pudo enviar tu recuerdo. Intenta de nuevo.' };
  }
  await ffTrack('recuerdo');
  return { ok: true, message: '¡Gracias por compartir tu recuerdo! Lo revisaremos con cariño antes de publicarlo.' };
}

/* ----------------------------- Estadísticas ----------------------------- */

/** Visitas reales (se llama desde el navegador, no desde la caché de la página). */
export async function ffBeacon(metric: string) {
  if (!/^visita(:(portal|alerta|tip|curiosidad|historia)(:[a-z0-9-]{2,60})?)?$/.test(metric)) return;
  const limited = await guard(`beacon:${metric}`, 30);
  if (limited) return;
  await ffTrack(metric);
}
