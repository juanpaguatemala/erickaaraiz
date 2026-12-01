import 'server-only';
import { publicClient } from '../supabase/public';
import type { PricingConfig } from '../pricing';
import type { Product, SearchParams, SearchResult } from '../types';
import type { CatalogProvider } from './types';

export const localProvider: CatalogProvider = {
  id: 'local',
  label: 'Catálogo propio',
  isConfigured: () => publicClient() !== null,
  async search(params: SearchParams, pricing: PricingConfig): Promise<SearchResult> {
    const page = Math.max(1, params.page ?? 1);
    const pageSize = Math.min(48, Math.max(1, params.pageSize ?? 12));
    const db = publicClient();
    if (!db) return { items: [], total: 0, page, pageSize, totalPages: 0, source: 'local' };
    const { data, error } = await db.rpc('search_products', {
      p_q: params.q?.slice(0, 80) || null,
      p_category: params.category || null,
      p_min_price: params.min ?? null,
      p_max_price: params.max ?? null,
      p_markup: pricing.markupPercent / 100,
      p_page: page,
      p_page_size: pageSize,
      p_sort: params.sort ?? 'relevancia',
    });
    if (error) throw new Error(error.message);
    const rows = (data ?? []) as (Product & { total_count: number })[];
    const total = rows[0] ? Number(rows[0].total_count) : 0;
    return {
      items: rows.map(({ total_count: _t, ...p }) => ({ ...p, provider_price: Number(p.provider_price), sale_price: p.sale_price == null ? null : Number(p.sale_price) })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      source: 'local',
    };
  },
};
