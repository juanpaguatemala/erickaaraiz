/** Forever Fan by Soy Ericka — configuración y tipos compartidos. */

export type FFKind = 'alerta' | 'tip' | 'curiosidad' | 'historia';
export type FFPriority = 'urgente' | 'alta' | 'normal';

export interface FFPost {
  id: string;
  kind: FFKind;
  slug: string;
  title: string;
  summary: string | null;
  body: string | null;
  image: string | null;
  category: string | null;
  priority: FFPriority;
  event_at: string | null;
  event_tz: string | null;
  link_url: string | null;
  link_label: string | null;
  video_url: string | null;
  status: 'borrador' | 'publicado' | 'oculto' | 'archivado';
  publish_at: string;
  expires_at: string | null;
  views: number;
  clicks: number;
}

/** Secciones del portal, en el orden por defecto. */
export const FF_SECTIONS = [
  { id: 'mexico', label: 'Rumbo a México' },
  { id: 'alertas', label: 'Fan Alert' },
  { id: 'tips', label: 'Fan Tips' },
  { id: 'curiosidades', label: 'Fan Curiosities' },
  { id: 'recuerdos', label: 'Fan Memories' },
  { id: 'eventos', label: 'Fan Nights' },
  { id: 'viajes', label: 'Fan Trips' },
  { id: 'historias', label: 'Fan Stories' },
  { id: 'comunidad', label: 'Fan Community' },
  { id: 'essentials', label: 'Fan Essentials' },
  { id: 'premio', label: 'El gran premio' },
] as const;
export type FFSectionId = (typeof FF_SECTIONS)[number]['id'];

export interface FFSettings {
  enabled: string; // 'si' | 'no' (página visible)
  heroImage: string;
  /** Portada opcional para celular (vertical o cuadrada). Si está vacía se usa la normal. */
  heroImageMobile: string;
  tagline: string;
  intro: string;
  eventDate: string; // YYYY-MM-DD
  eventTime: string; // HH:MM
  eventTz: string; // IANA
  eventCity: string;
  eventVenue: string;
  /** Orden de secciones, separado por comas (ids de FF_SECTIONS). */
  order: string;
  /** Secciones apagadas, separado por comas. */
  hidden: string;
  prizeMode: string; // 'expectativa' | 'oculto'
  /** Fan Essentials: ids de productos de la tienda, en orden, separados por comas. */
  essentials: string;
}

export const DEFAULT_FF: FFSettings = {
  enabled: 'si',
  heroImage: '/foreverfan/portada.webp',
  heroImageMobile: '',
  tagline: 'Hay pasiones que nunca pasan de moda.',
  intro: 'Música, nostalgia, amistad y sueños por cumplir. Acompáñame a vivir esta aventura.',
  eventDate: '2027-04-17',
  eventTime: '21:00',
  eventTz: 'America/Mexico_City',
  eventCity: 'Ciudad de México',
  eventVenue: 'Estadio GNP Seguros',
  order: FF_SECTIONS.map((s) => s.id).join(','),
  hidden: '',
  prizeMode: 'expectativa',
  essentials: '',
};

export function normalizeFF(raw: Partial<FFSettings> | null | undefined): FFSettings {
  const s = { ...DEFAULT_FF, ...(raw ?? {}) };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.eventDate)) s.eventDate = DEFAULT_FF.eventDate;
  if (!/^\d{2}:\d{2}$/.test(s.eventTime)) s.eventTime = DEFAULT_FF.eventTime;
  try {
    new Intl.DateTimeFormat('es', { timeZone: s.eventTz });
  } catch {
    s.eventTz = DEFAULT_FF.eventTz;
  }
  return s;
}

/** Orden efectivo de secciones visibles (agrega al final las que falten en la lista guardada). */
export function sectionOrder(s: FFSettings): FFSectionId[] {
  const valid = new Set<string>(FF_SECTIONS.map((x) => x.id));
  const hidden = new Set(s.hidden.split(',').map((x) => x.trim()));
  const listed = s.order.split(',').map((x) => x.trim()).filter((x) => valid.has(x));
  const all = [...new Set([...listed, ...FF_SECTIONS.map((x) => x.id)])] as FFSectionId[];
  return all.filter((id) => !hidden.has(id));
}

/** Diferencia horaria (minutos) de una zona IANA en un instante dado. */
function tzOffsetMinutes(tz: string, at: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUTC = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return Math.round((asUTC - at.getTime()) / 60000);
}

/** Convierte fecha y hora locales de una zona horaria a ISO UTC. */
export function zonedToISO(date: string, time: string, tz: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d, hh, mm));
  const off = tzOffsetMinutes(tz, guess);
  return new Date(guess.getTime() - off * 60000).toISOString();
}

export const KIND_PATH: Record<FFKind, string> = { alerta: 'alertas', tip: 'tips', curiosidad: 'curiosidades', historia: 'historias' };
export const PATH_KIND: Record<string, FFKind> = { alertas: 'alerta', tips: 'tip', curiosidades: 'curiosidad', historias: 'historia' };
export const KIND_LABEL: Record<FFKind, string> = { alerta: 'Fan Alert', tip: 'Fan Tips', curiosidad: 'Fan Curiosities', historia: 'Fan Stories' };

export const postUrl = (p: Pick<FFPost, 'kind' | 'slug'>) => `/foreverfan/${KIND_PATH[p.kind]}/${p.slug}`;

export function formatEventDate(iso: string, tz?: string | null) {
  const d = new Date(iso);
  const zone = tz || 'America/Guatemala';
  const date = new Intl.DateTimeFormat('es-GT', { timeZone: zone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  const time = new Intl.DateTimeFormat('es-GT', { timeZone: zone, hour: 'numeric', minute: '2-digit', hour12: true }).format(d);
  return `${date}, ${time}`;
}

export const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 110);

export const FF_INTERESTS = ['Conciertos', 'Colecciones', 'Karaokes', 'Viajes', 'Encuentros de fans', 'Tributos', 'Concursos', 'Belleza y estilo'];

export const FF_DISCLAIMER =
  'Forever Fan es una iniciativa independiente de Soy Ericka, creada para celebrar la música y la cultura de los fanáticos. No está afiliada ni patrocinada por los artistas, sus representantes, sellos discográficos u organizadores oficiales de conciertos.';
