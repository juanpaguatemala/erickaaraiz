import 'server-only';
import { publicClient } from './supabase/public';
import { mergeSettings, type SiteSettings } from './settings';
import type { Category, CollabService, GalleryPhoto, PortfolioItem, Product } from './types';
import { isPreloved } from './preloved';

/* Todas las lecturas devuelven valores vacíos si Supabase aún no está configurado,
   para que el sitio se pueda compilar y previsualizar sin base de datos. */

export async function getSettings(): Promise<SiteSettings> {
  const db = publicClient();
  if (!db) return mergeSettings([]);
  const { data } = await db.from('site_settings').select('key, value');
  return mergeSettings(data);
}

const PRODUCT_SELECT =
  'id, slug, name, description, images, provider_price, sale_price, availability, stock, provider_url, featured_rank, category:product_categories(slug, name)';

type ProductRow = Omit<Product, 'category_slug' | 'category_name'> & {
  category: { slug: string; name: string } | { slug: string; name: string }[] | null;
};

export function mapProduct(row: ProductRow): Product {
  const cat = Array.isArray(row.category) ? row.category[0] : row.category;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    images: row.images ?? [],
    provider_price: Number(row.provider_price),
    sale_price: row.sale_price == null ? null : Number(row.sale_price),
    availability: row.availability,
    stock: row.stock,
    provider_url: row.provider_url,
    featured_rank: row.featured_rank,
    category_slug: cat?.slug ?? null,
    category_name: cat?.name ?? null,
  };
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('active', true)
    .not('featured_rank', 'is', null)
    .order('featured_rank')
    .limit(6);
  return ((data ?? []) as unknown as ProductRow[]).map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.from('products').select(PRODUCT_SELECT).eq('slug', slug).eq('active', true).maybeSingle();
  return data ? mapProduct(data as unknown as ProductRow) : null;
}

/** Productos activos por id, en el mismo orden pedido (para listas de deseos). */
export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  const db = publicClient();
  const clean = [...new Set(ids)].filter((id) => /^[0-9a-f-]{36}$/i.test(id)).slice(0, 60);
  if (!db || !clean.length) return [];
  const { data } = await db.from('products').select(PRODUCT_SELECT).in('id', clean).eq('active', true);
  const byId = new Map(((data ?? []) as unknown as ProductRow[]).map((r) => [r.id, mapProduct(r)]));
  return clean.map((id) => byId.get(id)).filter((p): p is Product => !!p);
}

export async function getProductCategories(): Promise<Category[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.from('product_categories').select('*').order('sort_order');
  return data ?? [];
}

export async function getGallery(): Promise<{ categories: Category[]; photos: GalleryPhoto[] }> {
  const db = publicClient();
  if (!db) return { categories: [], photos: [] };
  const [cats, photos] = await Promise.all([
    db.from('gallery_categories').select('*').order('sort_order'),
    db.from('gallery_photos').select('*').order('sort_order').order('created_at', { ascending: false }),
  ]);
  return { categories: cats.data ?? [], photos: photos.data ?? [] };
}

export async function getCollaborations(): Promise<{ services: CollabService[]; portfolio: PortfolioItem[] }> {
  const db = publicClient();
  if (!db) return { services: [], portfolio: [] };
  const [s, p] = await Promise.all([
    db.from('collaboration_services').select('*').eq('active', true).order('sort_order'),
    db.from('portfolio_items').select('*').eq('published', true).order('sort_order'),
  ]);
  return { services: s.data ?? [], portfolio: p.data ?? [] };
}

/** Prendas de la categoría Pre-Loved: disponibles primero, luego las vendidas; las más nuevas arriba. */
export async function getPrelovedProducts(): Promise<Product[]> {
  const db = publicClient();
  if (!db) return [];
  const { data: cats } = await db.from('product_categories').select('id, slug, name');
  const ids = (cats ?? []).filter((c) => isPreloved(c.slug, c.name)).map((c) => c.id);
  if (!ids.length) return [];
  const { data } = await db
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('active', true)
    .in('category_id', ids)
    .order('created_at', { ascending: false })
    .limit(200);
  const list = ((data ?? []) as unknown as ProductRow[]).map(mapProduct);
  return [...list.filter((p) => p.availability !== 'agotado'), ...list.filter((p) => p.availability === 'agotado')];
}
