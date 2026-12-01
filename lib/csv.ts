import Papa from 'papaparse';
import type { Availability } from './types';

/** Fila normalizada de catálogo, venga de un CSV subido o de un feed autorizado del proveedor. */
export interface CatalogRow {
  provider_product_id: string;
  name: string;
  description: string | null;
  provider_price: number;
  /** undefined = vacío o sin columna: no se toca el precio fijo que ya tenga el producto. */
  sale_price: number | null | undefined;
  availability: Availability;
  stock: number | null;
  category: string | null;
  provider_url: string | null;
  images: string[];
  popularity: Record<string, number> | null;
  active: boolean | null;
}

export interface ParseResult {
  rows: CatalogRow[];
  errors: { line: number; message: string }[];
}

export const CSV_COLUMNS = [
  'id_proveedor', 'nombre', 'descripcion', 'precio_proveedor', 'precio_venta', 'disponibilidad',
  'existencias', 'categoria', 'url_original', 'imagenes', 'popularidad', 'activo',
] as const;

const ALIASES: Record<string, (typeof CSV_COLUMNS)[number]> = {
  id: 'id_proveedor', sku: 'id_proveedor', id_producto: 'id_proveedor', identificador: 'id_proveedor',
  name: 'nombre', producto: 'nombre',
  description: 'descripcion',
  precio: 'precio_proveedor', price: 'precio_proveedor', precio_original: 'precio_proveedor',
  precio_final: 'precio_venta', precio_de_venta: 'precio_venta', sale_price: 'precio_venta',
  availability: 'disponibilidad', estado: 'disponibilidad',
  stock: 'existencias', inventario: 'existencias',
  category: 'categoria',
  url: 'url_original', enlace: 'url_original', link: 'url_original',
  images: 'imagenes', imagen: 'imagenes', fotos: 'imagenes', fotografias: 'imagenes',
  popularity: 'popularidad', ventas: 'popularidad',
  active: 'activo', publicado: 'activo',
};

const norm = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase().replace(/[\s-]+/g, '_');

export function parsePrice(raw: unknown): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) && raw >= 0 ? raw : null;
  let s = String(raw ?? '').replace(/[Qq$\s]/g, '').replace(/GTQ/gi, '');
  if (!s) return null;
  // "1,399.00" → 1399.00 ; "1.399,00" → 1399.00 ; "149,50" → 149.50
  if (s.includes(',') && s.includes('.')) {
    s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (s.includes(',')) {
    s = /,\d{2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  }
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

function parseAvailability(raw: string, stock: number | null): Availability {
  const v = norm(raw);
  if (stock === 0) return 'agotado';
  if (['agotado', 'no', 'sin_existencias', 'out_of_stock', '0', 'false'].includes(v)) return 'agotado';
  if (['disponible', 'si', 'en_existencia', 'en_existencias', 'in_stock', '1', 'true'].includes(v)) return 'disponible';
  if (!v) return stock && stock > 0 ? 'disponible' : 'consultar';
  return 'consultar';
}

function parseBool(raw: string): boolean | null {
  const v = norm(raw);
  if (!v) return null;
  return ['si', 'true', '1', 'activo', 'publicado'].includes(v);
}

function parsePopularity(raw: string): Record<string, number> | null {
  const s = raw.trim();
  if (!s) return null;
  // "ventas=120; valoracion=4.8"  o  un número solo (= ventas)
  if (/^\d+(\.\d+)?$/.test(s)) return { ventas: Number(s) };
  const out: Record<string, number> = {};
  for (const part of s.split(/[;|]/)) {
    const [k, v] = part.split(/[=:]/).map((x) => x?.trim());
    if (k && v && Number.isFinite(Number(v))) out[norm(k)] = Number(v);
  }
  return Object.keys(out).length ? out : null;
}

export function normalizeRecord(rec: Record<string, unknown>, line: number): { row?: CatalogRow; error?: string } {
  const r: Record<string, string> = {};
  for (const [k, v] of Object.entries(rec)) {
    const key = norm(k);
    const canonical = (CSV_COLUMNS as readonly string[]).includes(key) ? key : ALIASES[key];
    if (canonical) r[canonical] = Array.isArray(v) ? v.join('|') : String(v ?? '').trim();
  }
  const name = r.nombre;
  if (!name) return { error: `Fila ${line}: falta el nombre.` };
  const price = parsePrice(r.precio_proveedor);
  if (price === null) return { error: `Fila ${line} (${name}): precio inválido "${r.precio_proveedor ?? ''}".` };
  const id = r.id_proveedor || r.url_original?.match(/p(\d{5,})/)?.[1] || '';
  if (!id) return { error: `Fila ${line} (${name}): falta id_proveedor.` };
  const stockN = r.existencias ? Number(r.existencias) : NaN;
  const stock = Number.isFinite(stockN) ? Math.max(0, Math.trunc(stockN)) : null;
  const images = (r.imagenes ?? '')
    .split(/[|\n]/)
    .map((s) => s.trim())
    .filter((s) => /^https?:\/\//i.test(s));
  const url = r.url_original && /^https?:\/\//i.test(r.url_original) ? r.url_original : null;
  return {
    row: {
      provider_product_id: id,
      name: name.slice(0, 200),
      description: r.descripcion || null,
      provider_price: price,
      sale_price: r.precio_venta ? parsePrice(r.precio_venta) : undefined,
      availability: parseAvailability(r.disponibilidad ?? '', stock),
      stock,
      category: r.categoria || null,
      provider_url: url,
      images,
      popularity: parsePopularity(r.popularidad ?? ''),
      active: parseBool(r.activo ?? ''),
    },
  };
}

export function parseCatalogCsv(text: string): ParseResult {
  const parsed = Papa.parse<Record<string, string>>(text.replace(/^﻿/, ''), {
    header: true,
    skipEmptyLines: 'greedy',
    delimitersToGuess: [',', ';', '\t'],
  });
  const result: ParseResult = { rows: [], errors: [] };
  parsed.errors.slice(0, 20).forEach((e) => result.errors.push({ line: (e.row ?? 0) + 2, message: e.message }));
  parsed.data.forEach((rec, i) => {
    const { row, error } = normalizeRecord(rec, i + 2);
    if (row) result.rows.push(row);
    else if (error) result.errors.push({ line: i + 2, message: error });
  });
  return result;
}
