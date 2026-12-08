import { NextResponse } from 'next/server';
import { publicClient } from '@/lib/supabase/public';
import { ffTrack } from '@/lib/foreverfan-data';

/** Redirige al enlace oficial de una publicación y cuenta el clic. Solo enlaces guardados en la base (sin redirecciones abiertas). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const home = new URL('/foreverfan', req.url);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.redirect(home);
  const db = publicClient();
  const { data } = db ? await db.from('ff_posts').select('slug, link_url').eq('id', id).maybeSingle() : { data: null };
  if (!data?.link_url || !/^https:\/\//.test(data.link_url)) return NextResponse.redirect(home);
  await ffTrack(`clic:${String(data.slug).slice(0, 60)}`);
  return NextResponse.redirect(data.link_url, 302);
}
