/**
 * Semilla Mía: snacks naturales de Ericka, vendidos por bolsa de 4 oz o por libra.
 * La lista se edita en el panel (una línea por producto: "Nombre | precio 4 oz | precio libra").
 */
export type SemillaSize = 'oz4' | 'lb' | 'kit';

export interface SemillaProduct {
  id: string;
  name: string;
  price4oz: number;
  priceLb: number;
  /** Solo canastas: precio por unidad. */
  priceKit?: number;
}

export interface SemillaSettings {
  enabled: string; // 'si' | 'no'
  minOrder: number; // mínimo del pedido en productos (Q)
  cardSurcharge: number; // % extra si paga con tarjeta
  products: string; // una línea por producto
  intro: string;
  /** Canastas navideñas: 'si' | 'no' */
  kitsEnabled: string;
  kitsTitle: string;
  /** Una línea por canasta: Nombre | precio | detalle | incluye (separado por comas) | imagen */
  kits: string;
}

export const SIZE_LABEL: Record<SemillaSize, string> = { oz4: 'Bolsa 4 oz', lb: 'Libra', kit: 'Canasta navideña' };

export interface SemillaKit {
  id: string;
  name: string;
  price: number;
  detail: string;
  includes: string[];
  image: string;
}

export const DEFAULT_SEMILLA: SemillaSettings = {
  enabled: 'si',
  minOrder: 100,
  cardSurcharge: 5,
  intro: 'Frutos secos, nueces, gomitas y más, ideales para disfrutar en cualquier momento del día.',
  kitsEnabled: 'si',
  kitsTitle: 'Canastas navideñas',
  kits: [
    'Mini Palangana Semilla Mía | 75 | 6 bolsitas de 4 oz (113 g) en palangana de 1.5 litros | Maní japonés, Maní garrapiñado, Maní chile con limón, Mix de gomitas, Gomitas de ositos, Macadamia | /semilla-mia/mini-palangana.webp',
    'Palangana Navideña Semilla Mía | 175 | 11 bolsitas de 4 oz (113 g) en palangana de 9 litros | Maní chile con limón, Maní salado, Maní barbacoa, Maní japonés, Maní horneado sin sal, Maní garrapiñado, Mix de gomitas, Gomitas de ositos, Habas peladas, Macadamia, Marañón | /semilla-mia/palangana-navidena.webp',
  ].join('\n'),
  products: [
    'Maní chile con limón | 10 | 30',
    'Maní salado | 10 | 30',
    'Maní barbacoa | 10 | 30',
    'Maní japonés | 10 | 35',
    'Maní horneado sin sal | 10 | 30',
    'Maní garrapiñado | 10 | 35',
    'Mix de gomitas | 15 | 55',
    'Gomitas de ositos | 15 | 55',
    'Habas peladas con sal | 20 | 70',
    'Macadamia | 20 | 95',
    'Marañón | 30 | 135',
  ].join('\n'),
};

const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const price = (s: string | undefined) => {
  const n = Number(String(s ?? '').replace(/[Qq\s]/g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
};

/** Convierte las líneas del panel en productos. Ignora líneas sin nombre o sin ningún precio. */
export function parseSemillaProducts(text: string): SemillaProduct[] {
  const seen = new Set<string>();
  const out: SemillaProduct[] = [];
  for (const line of text.split('\n')) {
    const [name, p4, plb] = line.split('|').map((x) => x.trim());
    if (!name) continue;
    const item = { id: slug(name), name, price4oz: price(p4), priceLb: price(plb) };
    if (!item.id || seen.has(item.id) || (!item.price4oz && !item.priceLb)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

/** Canastas desde el panel. La imagen debe ser una dirección (empieza con / o https://). */
export function parseSemillaKits(text: string): SemillaKit[] {
  const seen = new Set<string>();
  const out: SemillaKit[] = [];
  for (const line of text.split('\n')) {
    const [name, p, detail = '', includes = '', image = ''] = line.split('|').map((x) => x.trim());
    if (!name) continue;
    const id = `kit-${slug(name)}`;
    const value = price(p);
    if (seen.has(id) || !value) continue;
    seen.add(id);
    out.push({
      id,
      name,
      price: value,
      detail,
      includes: includes.split(',').map((x) => x.trim()).filter(Boolean),
      image: /^(\/|https:\/\/)/.test(image) ? image : '/semilla-mia/logo.webp',
    });
  }
  return out;
}

/** Productos y canastas en un solo catálogo (las canastas se venden por unidad, tamaño 'kit'). */
export function semillaCatalog(products: SemillaProduct[], kits: SemillaKit[]): SemillaProduct[] {
  return [...products, ...kits.map((k) => ({ id: k.id, name: k.name, price4oz: 0, priceLb: 0, priceKit: k.price }))];
}

export function unitCents(p: SemillaProduct, size: SemillaSize): number {
  if (size === 'kit') return Math.round((p.priceKit ?? 0) * 100);
  return Math.round((size === 'oz4' ? p.price4oz : p.priceLb) * 100);
}

export interface SemillaLine { productId: string; size: SemillaSize; quantity: number }

export interface SemillaTotals {
  lines: { product: SemillaProduct; size: SemillaSize; quantity: number; unitCents: number; lineCents: number }[];
  subtotalCents: number;
  surchargeCents: number;
}

/** Totales de productos. El recargo por tarjeta se calcula sobre productos + envío. */
export function semillaTotals(products: SemillaProduct[], lines: SemillaLine[], cardPct: number, shippingCents = 0, byCard = false): SemillaTotals {
  const byId = new Map(products.map((p) => [p.id, p]));
  const out: SemillaTotals['lines'] = [];
  for (const l of lines) {
    const p = byId.get(l.productId);
    const q = Math.floor(l.quantity);
    if (!p || q <= 0) continue;
    const u = unitCents(p, l.size);
    if (!u) continue;
    out.push({ product: p, size: l.size, quantity: q, unitCents: u, lineCents: u * q });
  }
  const subtotalCents = out.reduce((n, l) => n + l.lineCents, 0);
  const pct = Math.min(20, Math.max(0, Number(cardPct) || 0));
  const surchargeCents = byCard ? Math.round(((subtotalCents + shippingCents) * pct) / 100) : 0;
  return { lines: out, subtotalCents, surchargeCents };
}

export function normalizeSemilla(raw: Partial<SemillaSettings> | null | undefined): SemillaSettings {
  const s = { ...DEFAULT_SEMILLA, ...(raw ?? {}) };
  const m = Number(s.minOrder);
  s.minOrder = Number.isFinite(m) && m >= 0 ? m : DEFAULT_SEMILLA.minOrder;
  const c = Number(s.cardSurcharge);
  s.cardSurcharge = Number.isFinite(c) && c >= 0 && c <= 20 ? c : DEFAULT_SEMILLA.cardSurcharge;
  if (!String(s.products || '').trim()) s.products = DEFAULT_SEMILLA.products;
  if (typeof s.kits !== 'string') s.kits = DEFAULT_SEMILLA.kits;
  if (!String(s.kitsTitle || '').trim()) s.kitsTitle = DEFAULT_SEMILLA.kitsTitle;
  return s;
}

/** Las canastas ya son un pedido completo: si el pedido lleva una, no se exige el mínimo. */
export function meetsMinimum(lines: { size: SemillaSize }[], subtotalCents: number, minCents: number): boolean {
  return minCents <= 0 || subtotalCents >= minCents || lines.some((l) => l.size === 'kit');
}
