import { DEFAULT_PRICING, type PricingConfig } from './pricing';
import { DEFAULT_SHIPPING, normalizeShipping, type ShippingSettings } from './shipping';
import { DEFAULT_PAYMENTS, normalizePayments, type PaymentSettings } from './payments';
import { DEFAULT_SEMILLA, normalizeSemilla, type SemillaSettings } from './semilla';

/** Todo el texto editable del sitio. Vacío = la sección no se muestra. Nada inventado. */
export interface SiteSettings {
  site: {
    brandName: string;
    logoSubtitle: string;
    heroTitle: string;
    heroScript: string;
    tagline: string;
    heroImage: string;
    welcomeTitle: string;
    welcomeText: string;
    intro: string;
  };
  about: {
    photo: string;
    bio: string;
    history: string;
    interests: string;
    beauty: string;
    home: string;
    philosophy: string;
  };
  social: {
    instagram: string;
    facebook: string;
    tiktok: string;
    youtube: string;
    whatsapp: string;
    email: string;
  };
  commerce: PricingConfig;
  /** Opciones de entrega y sus tarifas. */
  shipping: ShippingSettings;
  /** Pago por transferencia y WhatsApp de ventas. */
  payments: PaymentSettings;
  /** Semilla Mía: snacks por bolsa de 4 oz o por libra. */
  semilla: SemillaSettings;
  collab: { intro: string };
  mediakit: { url: string; note: string };
  /** Cifras de la sección "Sobre mí" en inicio. Solo datos reales; vacías = no se muestran. */
  highlights: { stat1Value: string; stat1Label: string; stat2Value: string; stat2Label: string; stat3Value: string; stat3Label: string };
  /** Testimonios reales (hasta 3). Vacíos = la sección no aparece. */
  /** Publicaciones de Instagram elegidas a mano (una URL por línea). */
  instagram: { posts: string };
  testimonials: { t1Name: string; t1Text: string; t1Photo: string; t2Name: string; t2Text: string; t2Photo: string; t3Name: string; t3Text: string; t3Photo: string };
}

export const DEFAULT_SETTINGS: SiteSettings = {
  site: {
    brandName: 'Ericka',
    logoSubtitle: 'Belleza · Hogar · Estilo de vida',
    heroTitle: 'Belleza, hogar y',
    heroScript: 'estilo de vida',
    tagline: 'Compartiendo momentos reales.',
    heroImage: '',
    welcomeTitle: 'Bienvenida',
    welcomeText: '',
    intro: '',
  },
  about: { photo: '', bio: '', history: '', interests: '', beauty: '', home: '', philosophy: '' },
  social: { instagram: '', facebook: '', tiktok: '', youtube: '', whatsapp: '', email: '' },
  commerce: DEFAULT_PRICING,
  shipping: DEFAULT_SHIPPING,
  payments: DEFAULT_PAYMENTS,
  semilla: DEFAULT_SEMILLA,
  collab: { intro: '' },
  mediakit: { url: '', note: '' },
  highlights: { stat1Value: '', stat1Label: '', stat2Value: '', stat2Label: '', stat3Value: '', stat3Label: '' },
  instagram: { posts: '' },
  testimonials: { t1Name: '', t1Text: '', t1Photo: '', t2Name: '', t2Text: '', t2Photo: '', t3Name: '', t3Text: '', t3Photo: '' },
};

export function getHighlights(h: SiteSettings['highlights']) {
  return ([1, 2, 3] as const)
    .map((n) => ({ value: h[`stat${n}Value`].trim(), label: h[`stat${n}Label`].trim() }))
    .filter((x) => x.value && x.label);
}

export function getTestimonials(t: SiteSettings['testimonials']) {
  return ([1, 2, 3] as const)
    .map((n) => ({ name: t[`t${n}Name`].trim(), text: t[`t${n}Text`].trim(), photo: t[`t${n}Photo`].trim() }))
    .filter((x) => x.name && x.text);
}

export type SettingsKey = keyof SiteSettings;
export const SETTINGS_KEYS = Object.keys(DEFAULT_SETTINGS) as SettingsKey[];

export function mergeSettings(rows: { key: string; value: unknown }[] | null | undefined): SiteSettings {
  const out = structuredClone(DEFAULT_SETTINGS) as SiteSettings;
  for (const row of rows ?? []) {
    if (!SETTINGS_KEYS.includes(row.key as SettingsKey)) continue;
    const key = row.key as SettingsKey;
    if (row.value && typeof row.value === 'object') {
      (out as unknown as Record<string, object>)[key] = { ...out[key], ...(row.value as object) };
    }
  }
  const c = out.commerce;
  c.markupPercent = Number.isFinite(Number(c.markupPercent)) ? Number(c.markupPercent) : DEFAULT_PRICING.markupPercent;
  c.shippingFee = Number.isFinite(Number(c.shippingFee)) ? Number(c.shippingFee) : DEFAULT_PRICING.shippingFee;
  c.shippingMode = c.shippingMode === 'por_producto' ? 'por_producto' : 'por_pedido';
  out.shipping = normalizeShipping(out.shipping);
  out.payments = normalizePayments(out.payments);
  out.semilla = normalizeSemilla(out.semilla);
  return out;
}

