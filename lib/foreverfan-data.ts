import 'server-only';
import { publicClient } from './supabase/public';
import { serviceClient } from './supabase/admin';
import { normalizeFF, type FFKind, type FFPost, type FFSettings } from './foreverfan';

const POST_SELECT = 'id, kind, slug, title, summary, body, image, category, priority, event_at, event_tz, link_url, link_label, video_url, status, publish_at, expires_at, views, clicks';
const PRIORITY_RANK: Record<string, number> = { urgente: 0, alta: 1, normal: 2 };

export async function getFFSettings(): Promise<FFSettings> {
  const db = publicClient();
  if (!db) return normalizeFF(null);
  const { data } = await db.from('site_settings').select('value').eq('key', 'foreverfan').maybeSingle();
  return normalizeFF((data?.value as Partial<FFSettings>) ?? null);
}

/** Publicaciones visibles (la política de la base ya filtra estado, programación y vencimiento). */
export async function getFFPosts(kind: FFKind, limit = 12): Promise<FFPost[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.from('ff_posts').select(POST_SELECT).eq('kind', kind).order('publish_at', { ascending: false }).limit(limit);
  const rows = (data ?? []) as FFPost[];
  if (kind === 'alerta') rows.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || +new Date(b.publish_at) - +new Date(a.publish_at));
  return rows;
}

export async function getFFPost(kind: FFKind, slug: string): Promise<FFPost | null> {
  const db = publicClient();
  if (!db || !/^[a-z0-9-]{2,120}$/.test(slug)) return null;
  const { data } = await db.from('ff_posts').select(POST_SELECT).eq('kind', kind).eq('slug', slug).maybeSingle();
  return (data as FFPost) ?? null;
}

export interface FFMemoryPublic { id: string; name: string; place: string | null; title: string; story: string; photos: string[]; featured: boolean }

export async function getApprovedMemories(limit = 24): Promise<FFMemoryPublic[]> {
  try {
    const { data } = await serviceClient()
      .from('ff_memories')
      .select('id, name, place, title, story, photos, featured')
      .eq('status', 'aprobado')
      .order('featured', { ascending: false })
      .order('reviewed_at', { ascending: false })
      .limit(limit);
    return (data ?? []) as FFMemoryPublic[];
  } catch {
    return [];
  }
}

/** Suma una métrica diaria (visitas, clics, registros). Nunca rompe la página si falla. */
export async function ffTrack(metric: string) {
  try {
    await serviceClient().rpc('ff_track', { p_metric: metric.slice(0, 80) });
  } catch {
    /* ignorar */
  }
}
