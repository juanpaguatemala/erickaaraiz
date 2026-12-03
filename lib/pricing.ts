/**
 * Cálculo de precios.
 *   Precio de venta = precio del proveedor × (1 + recargo)      (recargo por defecto 18 %)
 *   Envío            = tarifa fija (Q30 por defecto), por pedido o por producto según configuración
 * Todo se calcula en centavos enteros para evitar errores de redondeo.
 */
export type ShippingMode = 'por_pedido' | 'por_producto';

export interface PricingConfig {
  markupPercent: number; // 18 = 18 %
  shippingFee: number; // en quetzales
  shippingMode: ShippingMode;
}

export const DEFAULT_PRICING: PricingConfig = { markupPercent: 18, shippingFee: 30, shippingMode: 'por_pedido' };

const toCents = (q: number) => Math.round(q * 100);
const fromCents = (c: number) => c / 100;

export function salePriceCents(providerPrice: number, cfg: PricingConfig = DEFAULT_PRICING): number {
  // round(precio × (100 + recargo) / 100) en centavos
  return Math.round((toCents(providerPrice) * (100 + cfg.markupPercent)) / 100);
}

export function salePrice(providerPrice: number, cfg: PricingConfig = DEFAULT_PRICING): number {
  return fromCents(salePriceCents(providerPrice, cfg));
}

/**
 * Precio de venta real de un producto: el precio fijo si el producto lo tiene,
 * o el calculado con el recargo si no.
 */
export function unitPriceCents(providerPrice: number, fixedPrice: number | null | undefined, cfg: PricingConfig = DEFAULT_PRICING): number {
  return fixedPrice != null && Number.isFinite(fixedPrice) && fixedPrice > 0 ? toCents(fixedPrice) : salePriceCents(providerPrice, cfg);
}

export function unitPrice(providerPrice: number, fixedPrice: number | null | undefined, cfg: PricingConfig = DEFAULT_PRICING): number {
  return fromCents(unitPriceCents(providerPrice, fixedPrice, cfg));
}

/** Precio de venta de un producto + envío (como en el ejemplo del documento: Q100 → Q148). */
export function priceWithShipping(providerPrice: number, cfg: PricingConfig = DEFAULT_PRICING): number {
  return fromCents(salePriceCents(providerPrice, cfg) + toCents(cfg.shippingFee));
}

export interface PricedLine {
  providerPrice: number;
  /** Precio de venta fijo del producto, si lo tiene. */
  fixedPrice?: number | null;
  quantity: number;
}

export interface OrderTotals {
  subtotal: number;
  shipping: number;
  total: number;
  lines: { unitPrice: number; lineTotal: number }[];
}

/**
 * Totales del pedido. Si se pasa `shippingOverrideCents` (según el método de entrega elegido), se usa ese envío;
 * si no, se usa la tarifa fija de la configuración.
 */
export function orderTotals(lines: PricedLine[], cfg: PricingConfig = DEFAULT_PRICING, shippingOverrideCents?: number): OrderTotals {
  let subtotalC = 0;
  let units = 0;
  const out = lines.map((l) => {
    const unitC = unitPriceCents(l.providerPrice, l.fixedPrice, cfg);
    const lineC = unitC * l.quantity;
    subtotalC += lineC;
    units += l.quantity;
    return { unitPrice: fromCents(unitC), lineTotal: fromCents(lineC) };
  });
  const feeC = toCents(cfg.shippingFee);
  const shippingC =
    lines.length === 0 ? 0 : shippingOverrideCents !== undefined ? shippingOverrideCents : cfg.shippingMode === 'por_producto' ? feeC * units : feeC;
  return { subtotal: fromCents(subtotalC), shipping: fromCents(shippingC), total: fromCents(subtotalC + shippingC), lines: out };
}

/** Convierte un precio de venta (filtro de la clienta) a su equivalente en precio de proveedor. */
export function providerPriceFromSale(sale: number, cfg: PricingConfig = DEFAULT_PRICING): number {
  return sale / (1 + cfg.markupPercent / 100);
}
