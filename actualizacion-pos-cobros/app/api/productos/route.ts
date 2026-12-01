import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { TTLCache } from '@/lib/cache';
import { getSettings } from '@/lib/data';
import { searchCatalog } from '@/lib/providers';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import type { SearchResult } from '@/lib/types';

// Caché corta: los cambios de precio o disponibilidad del panel se ven en segundos.
const cache = new TTLCache<SearchResult>(15_000);

const num = z.preprocess((v) => (v === '' || v == null ? undefined : Number(v)), z.number().min(0).max(1_000_000).optional());
const schema = z.object({
  q: z.string().trim().max(80).optional(),
  category: z.string().trim().max(60).regex(/^[a-z0-9-]*$/).optional(),
  min: num,
  max: num,
  sort: z.enum(['relevancia', 'precio_asc', 'precio_desc', 'recientes']).optional(),
  page: z.preprocess((v) => (v ? Number(v) : 1), z.number().int().min(1).max(500)),
});

/** Búsqueda en el catálogo, procesada en el servidor, con caché temporal y límite de solicitudes. */
export async function GET(req: NextRequest) {
  const limit = rateLimit(`buscar:${clientIp(req.headers)}`, 60, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: 'Demasiadas búsquedas seguidas. Espera unos segundos.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  }
  const parsed = schema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ error: 'Parámetros de búsqueda inválidos.' }, { status: 400 });

  const params = { ...parsed.data, q: parsed.data.q || undefined, category: parsed.data.category || undefined, pageSize: 12 };
  const key = JSON.stringify(params);
  const hit = cache.get(key);
  if (hit) return NextResponse.json(hit, { headers: { 'X-Cache': 'HIT', 'Cache-Control': 'public, max-age=0, s-maxage=15, stale-while-revalidate=15' } });

  try {
    const { commerce } = await getSettings();
    const result = await searchCatalog(params, commerce);
    cache.set(key, result);
    return NextResponse.json(result, { headers: { 'X-Cache': 'MISS', 'Cache-Control': 'public, max-age=0, s-maxage=15, stale-while-revalidate=15' } });
  } catch (e) {
    console.error('[buscar]', e);
    return NextResponse.json({ error: 'No se pudo consultar el catálogo. Intenta de nuevo.' }, { status: 502 });
  }
}
