import { DEFAULT_PRICING, type PricingConfig } from './pricing';

/** Todo el texto editable del sitio. Vacío = la sección no se muestra. Nada inventado. */
export interface SiteSettings {
  site: {
    brandName: string;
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
  collab: { intro: string };
  mediakit: { url: string; note: string };
}

export const DEFAULT_SETTINGS: SiteSettings = {
  site: {
    brandName: 'Ericka',
    tagline: 'Belleza, hogar y estilo de vida. Compartiendo momentos reales.',
    heroImage: '',
    welcomeTitle: 'Bienvenida',
    welcomeText: '',
    intro: '',
  },
  about: { photo: '', bio: '', history: '', interests: '', beauty: '', home: '', philosophy: '' },
  social: { instagram: '', facebook: '', tiktok: '', youtube: '', whatsapp: '', email: '' },
  commerce: DEFAULT_PRICING,
  collab: { intro: '' },
  mediakit: { url: '', note: '' },
};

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
  return out;
}
