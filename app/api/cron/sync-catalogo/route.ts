import { NextResponse, type NextRequest } from 'next/server';
import { revalidatePath } from 'next/cache';
import { importCatalogRows } from '@/lib/catalog-import';
import { feedConfigured, fetchProviderFeed } from '@/lib/providers/feed';
import { serviceClient } from '@/lib/supabase/admin';

/**
 * Sincroniza precio y disponibilidad desde el feed AUTORIZADO de CompraYa GT.
 * Vercel Cron la llama según vercel.json con "Authorization: Bearer CRON_SECRET".
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'no autorizado' }, { status: 401 });
  }
  if (!feedConfigured()) return NextResponse.json({ ok: true, omitido: 'COMPRAYA_FEED_URL no configurado; se usa el catálogo manual.' });

  const { rows, errors } = await fetchProviderFeed();
  const summary = await importCatalogRows(serviceClient(), rows, 'comprayagt');
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, ...summary, errores_feed: errors.slice(0, 50) });
}
