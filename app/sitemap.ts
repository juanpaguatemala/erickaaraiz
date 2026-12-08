import type { MetadataRoute } from 'next';
import { publicClient } from '@/lib/supabase/public';
import { KIND_PATH, type FFKind } from '@/lib/foreverfan';

const BASE = (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('localhost') ? process.env.NEXT_PUBLIC_SITE_URL : 'https://soyericka.com').replace(/\/$/, '');

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed = ['', '/sobre-mi', '/galeria', '/colaboraciones', '/tienda', '/semilla-mia', '/contacto', '/foreverfan', '/politicas/garantia', '/politicas/envios'].map((p) => ({
    url: `${BASE}${p}`,
    changeFrequency: 'weekly' as const,
    priority: p === '' ? 1 : 0.7,
  }));
  const db = publicClient();
  if (!db) return fixed;
  const [{ data: posts }, { data: products }] = await Promise.all([
    db.from('ff_posts').select('kind, slug, updated_at').limit(1000),
    db.from('products').select('slug, updated_at').eq('active', true).limit(2000),
  ]);
  return [
    ...fixed,
    ...(posts ?? []).map((p) => ({ url: `${BASE}/foreverfan/${KIND_PATH[p.kind as FFKind]}/${p.slug}`, lastModified: p.updated_at, priority: 0.6 })),
    ...(products ?? []).map((p) => ({ url: `${BASE}/tienda/${p.slug}`, lastModified: p.updated_at, priority: 0.5 })),
  ];
}
