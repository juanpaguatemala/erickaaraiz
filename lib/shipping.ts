/**
 * Opciones de entrega: recoger en tienda, Forza o Cargo Expreso.
 * "Capital" = departamento de Guatemala. Envío gratis desde cierto subtotal (no aplica a recoger, que ya es gratis).
 */
export type DeliveryMethod = 'recoger' | 'forza' | 'cargo';

export interface ShippingSettings {
  pickupEnabled: string; // 'si' | 'no'
  pickupAddress: string;
  pickupHours: string;
  forzaEnabled: string;
  forzaCapital: number;
  forzaDepartamentos: number;
  cargoEnabled: string;
  cargoCapital: number;
  cargoDepartamentos: number;
  freeShippingFrom: number; // 0 = sin envío gratis
}

export const DEFAULT_SHIPPING: ShippingSettings = {
  pickupEnabled: 'si',
  pickupAddress: '4 calle 6-83, zona 13, Ciudad de Guatemala',
  pickupHours: 'Lunes a viernes, de 5:30 a 12:00 p. m.',
  forzaEnabled: 'si',
  forzaCapital: 30,
  forzaDepartamentos: 40,
  cargoEnabled: 'si',
  cargoCapital: 35,
  cargoDepartamentos: 45,
  freeShippingFrom: 800,
};

export const METHOD_LABEL: Record<DeliveryMethod, string> = {
  recoger: 'Recoger en zona 13',
  forza: 'Envío por Forza',
  cargo: 'Envío por Cargo Expreso',
};

export const isCapital = (department: string | null | undefined) => (department ?? '').trim().toLowerCase() === 'guatemala';

export function methodEnabled(method: DeliveryMethod, s: ShippingSettings): boolean {
  if (method === 'recoger') return s.pickupEnabled !== 'no';
  if (method === 'forza') return s.forzaEnabled !== 'no';
  return s.cargoEnabled !== 'no';
}

export function enabledMethods(s: ShippingSettings): DeliveryMethod[] {
  return (['recoger', 'forza', 'cargo'] as const).filter((m) => methodEnabled(m, s));
}

/** Costo de envío en centavos. null = método no disponible. */
export function shippingCents(method: DeliveryMethod, department: string | null | undefined, subtotalCents: number, s: ShippingSettings): number | null {
  if (!methodEnabled(method, s)) return null;
  if (method === 'recoger') return 0;
  const freeFrom = Math.round(Number(s.freeShippingFrom || 0) * 100);
  if (freeFrom > 0 && subtotalCents >= freeFrom) return 0;
  const capital = isCapital(department);
  const q = method === 'forza' ? (capital ? s.forzaCapital : s.forzaDepartamentos) : capital ? s.cargoCapital : s.cargoDepartamentos;
  return Math.max(0, Math.round(Number(q || 0) * 100));
}

/** Lo que le falta a la clienta para el envío gratis (en quetzales), o 0 si ya lo tiene / no aplica. */
export function missingForFree(subtotal: number, s: ShippingSettings): number {
  const from = Number(s.freeShippingFrom || 0);
  if (from <= 0 || subtotal >= from) return 0;
  return Math.round((from - subtotal) * 100) / 100;
}

/** Normaliza lo que viene de la base de datos. */
export function normalizeShipping(raw: Partial<ShippingSettings> | null | undefined): ShippingSettings {
  const s = { ...DEFAULT_SHIPPING, ...(raw ?? {}) };
  for (const k of ['forzaCapital', 'forzaDepartamentos', 'cargoCapital', 'cargoDepartamentos', 'freeShippingFrom'] as const) {
    const n = Number(s[k]);
    s[k] = Number.isFinite(n) && n >= 0 ? n : DEFAULT_SHIPPING[k];
  }
  return s;
}
