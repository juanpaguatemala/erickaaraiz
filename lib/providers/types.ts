import type { PricingConfig } from '../pricing';
import type { SearchParams, SearchResult } from '../types';

/**
 * Contrato de un catálogo. Hoy solo existe el catálogo local (Supabase), que se alimenta
 * por carga manual, CSV o un feed autorizado. Si CompraYa GT habilita una API de búsqueda
 * en vivo, se implementa esta interfaz y se registra en providers/index.ts.
 */
export interface CatalogProvider {
  id: string;
  label: string;
  isConfigured(): boolean;
  search(params: SearchParams, pricing: PricingConfig): Promise<SearchResult>;
}
