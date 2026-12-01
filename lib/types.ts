export type Availability = 'disponible' | 'agotado' | 'consultar';

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  images: string[];
  provider_price: number;
  /** Precio de venta fijo (opcional). Si existe, reemplaza al calculado con el recargo. */
  sale_price: number | null;
  availability: Availability;
  stock: number | null;
  category_slug: string | null;
  category_name: string | null;
  provider_url: string | null;
  featured_rank: number | null;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  sort_order: number;
}

export interface GalleryPhoto {
  id: string;
  category_id: number | null;
  url: string;
  storage_path: string | null;
  caption: string | null;
  alt: string | null;
  sort_order: number;
  featured: boolean;
}

export interface CollabService {
  id: string;
  title: string;
  description: string | null;
  sort_order: number;
  active: boolean;
}

export interface PortfolioItem {
  id: string;
  brand_name: string;
  logo_url: string | null;
  media_type: 'image' | 'video' | 'link';
  media_url: string | null;
  link_url: string | null;
  description: string | null;
  sort_order: number;
  published: boolean;
}

export interface SearchParams {
  q?: string;
  category?: string;
  min?: number;
  max?: number;
  sort?: 'relevancia' | 'precio_asc' | 'precio_desc' | 'recientes';
  page?: number;
  pageSize?: number;
}

export interface SearchResult {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  source: 'local' | 'proveedor';
}

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  disponible: 'Disponible',
  agotado: 'Agotado',
  consultar: 'Consultar disponibilidad',
};
