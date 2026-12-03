/**
 * Semilla Mía: snacks naturales de Ericka, vendidos por bolsa de 4 oz o por libra.
 * La lista se edita en el panel (una línea por producto: "Nombre | precio 4 oz | precio libra").
 */
export type SemillaSize = 'oz4' | 'lb';

export interface SemillaProduct {
  id: string;
  name: string;
  price4oz: number;
  priceLb: number;
}

export interface SemillaSettings {
  enabled: string; // 'si' | 'no'
  minOrder: number; // mínimo del pedido en productos (Q)
  cardSurcharge: number; // % extra si paga con tarjeta
  products: string; // una línea por producto
  intro: string;
}

export const SIZE_LABEL: Record<SemillaSize, string> = { oz4: 'Bolsa 4 oz', lb: 'Libra' };

export const DEFAULT_SEMILLA: SemillaSettings = {
  enabled: 'si',
  minOrder: 100,
  cardSurcharge: 5,
  intro: 'Frutos secos, nueces, gomitas y más, ideales para disfrutar en cualquier momento del día.',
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

export function unitCents(p: SemillaProduct, size: SemillaSize): number {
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
  return s;
}
