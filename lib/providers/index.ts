import 'server-only';
import type { PricingConfig } from '../pricing';
import type { SearchParams, SearchResult } from '../types';
import { localProvider } from './local';
import type { CatalogProvider } from './types';

/**
 * Proveedores de búsqueda en vivo, en orden de preferencia.
 * Vacío a propósito: CompraYa GT no publica una API. Cuando exista acceso autorizado,
 * agregar aquí su implementación de CatalogProvider.
 */
const liveProviders: CatalogProvider[] = [];

export async function searchCatalog(params: SearchParams, pricing: PricingConfig): Promise<SearchResult> {
  for (const p of liveProviders) {
    if (!p.isConfigured()) continue;
    try {
      return await p.search(params, pricing);
    } catch (err) {
      console.error(`[catalogo] ${p.id} falló, se usa el catálogo local`, err);
    }
  }
  return localProvider.search(params, pricing);
}
