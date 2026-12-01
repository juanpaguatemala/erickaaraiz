import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { CatalogRow } from './csv';
import { slugify } from './format';

export interface ImportSummary {
  received: number;
  saved: number;
  createdCategories: string[];
  errors: string[];
}

/** Inserta o actualiza productos por (proveedor, id_proveedor). No toca los favoritos elegidos a mano. */
export async function importCatalogRows(db: SupabaseClient, rows: CatalogRow[], provider = 'comprayagt'): Promise<ImportSummary> {
  const summary: ImportSummary = { received: rows.length, saved: 0, createdCategories: [], errors: [] };
  if (!rows.length) return summary;

  const { data: cats } = await db.from('product_categories').select('id, slug, name');
  const bySlug = new Map((cats ?? []).map((c) => [c.slug as string, c.id as number]));

  for (const name of new Set(rows.map((r) => r.category).filter(Boolean) as string[])) {
    const slug = slugify(name);
    if (!slug || bySlug.has(slug)) continue;
    const { data, error } = await db.from('product_categories').insert({ slug, name, sort_order: 100 }).select('id').single();
    if (error) summary.errors.push(`Categoría "${name}": ${error.message}`);
    else {
      bySlug.set(slug, data.id);
      summary.createdCategories.push(name);
    }
  }

  const now = new Date().toISOString();
  const payload = rows.map((r) => {
    const rec: Record<string, unknown> = {
      provider,
      provider_product_id: r.provider_product_id,
      slug: `${slugify(r.name) || 'producto'}-${slugify(r.provider_product_id)}`.slice(0, 120),
      name: r.name,
      description: r.description,
      provider_price: r.provider_price,
      availability: r.availability,
      stock: r.stock,
      category_id: r.category ? bySlug.get(slugify(r.category)) ?? null : null,
      provider_url: r.provider_url,
      images: r.images,
      popularity: r.popularity,
      last_synced_at: now,
    };
    if (r.active !== null) rec.active = r.active;
    if (r.sale_price !== undefined) rec.sale_price = r.sale_price;
    return rec;
  });

  for (let i = 0; i < payload.length; i += 200) {
    const chunk = payload.slice(i, i + 200);
    const { error, count } = await db
      .from('products')
      .upsert(chunk, { onConflict: 'provider,provider_product_id', count: 'exact' });
    if (error) summary.errors.push(`Lote ${i / 200 + 1}: ${error.message}`);
    else summary.saved += count ?? chunk.length;
  }
  return summary;
}
