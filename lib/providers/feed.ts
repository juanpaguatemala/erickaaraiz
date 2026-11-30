import 'server-only';
import { parseCatalogCsv, normalizeRecord, type CatalogRow } from '../csv';

/**
 * Lee el feed AUTORIZADO de CompraYa GT (CSV o JSON) desde COMPRAYA_FEED_URL.
 * No hace scraping: si la variable no está configurada, no hace nada.
 */
export function feedConfigured() {
  return Boolean(process.env.COMPRAYA_FEED_URL);
}

export async function fetchProviderFeed(): Promise<{ rows: CatalogRow[]; errors: string[] }> {
  const url = process.env.COMPRAYA_FEED_URL;
  if (!url) return { rows: [], errors: ['COMPRAYA_FEED_URL no está configurado.'] };
  const headers: Record<string, string> = { 'User-Agent': 'ErickaStore-FeedSync/1.0' };
  if (process.env.COMPRAYA_FEED_TOKEN) headers.Authorization = `Bearer ${process.env.COMPRAYA_FEED_TOKEN}`;

  const res = await fetch(url, { headers, cache: 'no-store', signal: AbortSignal.timeout(30_000) });
  if (!res.ok) return { rows: [], errors: [`El feed respondió ${res.status}.`] };
  const text = await res.text();
  const isJson = (res.headers.get('content-type') ?? '').includes('json') || /^\s*[[{]/.test(text);

  if (!isJson) {
    const parsed = parseCatalogCsv(text);
    return { rows: parsed.rows, errors: parsed.errors.map((e) => e.message) };
  }
  const json = JSON.parse(text) as unknown;
  const list = Array.isArray(json) ? json : ((json as { products?: unknown[] }).products ?? []);
  const rows: CatalogRow[] = [];
  const errors: string[] = [];
  list.forEach((rec, i) => {
    const { row, error } = normalizeRecord(rec as Record<string, unknown>, i + 1);
    if (row) rows.push(row);
    else if (error) errors.push(error);
  });
  return { rows, errors };
}
