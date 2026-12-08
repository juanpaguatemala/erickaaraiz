import Link from 'next/link';
import { FFNav } from '@/components/admin/foreverfan/FFNav';
import { PostRowActions } from '@/components/admin/foreverfan/PostRowActions';
import { PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { KIND_LABEL, postUrl, type FFKind } from '@/lib/foreverfan';

export const dynamic = 'force-dynamic';
const KINDS: FFKind[] = ['alerta', 'tip', 'curiosidad', 'historia'];

export default async function FFPostsAdmin({ searchParams }: PageProps<'/admin/foreverfan/publicaciones'>) {
  const sp = await searchParams;
  const kind = (KINDS.includes(sp.tipo as FFKind) ? sp.tipo : 'alerta') as FFKind;
  const { db } = await requireAdmin();
  const { data } = await db.from('ff_posts').select('id, kind, slug, title, priority, status, publish_at, expires_at').eq('kind', kind).order('publish_at', { ascending: false });
  const now = Date.now();

  return (
    <>
      <PageTitle title="Forever Fan · Publicaciones">
        <Link href={`/admin/foreverfan/publicaciones/nuevo?tipo=${kind}`} className="btn-primario">Nueva publicación</Link>
      </PageTitle>
      <FFNav />
      {sp.ok && <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800">Publicación guardada.</p>}
      {sp.error === 'slug' && <p className="mb-4 rounded-xl bg-rosa-50 px-4 py-3 text-[15px] text-rosa-700">Ya existe una publicación con esa dirección (slug). Cambia el título o el slug.</p>}
      <div className="mb-5 flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <Link key={k} href={`/admin/foreverfan/publicaciones?tipo=${k}`} className={`rounded-full px-4 py-1.5 text-[14px] ${k === kind ? 'bg-rosa-100 font-medium text-ciruela-800' : 'text-tinta-700 hover:bg-white'}`}>
            {KIND_LABEL[k]}
          </Link>
        ))}
      </div>
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-beige-100">
        <table className="w-full min-w-[760px] text-left text-[15px]">
          <thead className="border-b border-beige-100 text-[13px] text-tinta-700">
            <tr><th className="px-4 py-3 font-medium">Título</th><th className="font-medium">Publicación</th><th className="font-medium">Visible</th><th className="font-medium">Estado</th></tr>
          </thead>
          <tbody className="divide-y divide-beige-100">
            {(data ?? []).length === 0 && <tr><td colSpan={4} className="px-4 py-6 text-tinta-700">Aún no hay publicaciones de este tipo.</td></tr>}
            {(data ?? []).map((p) => {
              const scheduled = +new Date(p.publish_at) > now;
              const expired = p.expires_at && +new Date(p.expires_at) <= now;
              const live = p.status === 'publicado' && !scheduled && !expired;
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/foreverfan/publicaciones/${p.id}`} className="font-medium hover:text-rosa-700">{p.title}</Link>
                    {p.priority !== 'normal' && <span className="ml-2 rounded-full bg-rosa-100 px-2 py-0.5 text-[11px] text-ciruela-700">{p.priority}</span>}
                    {live && <Link href={postUrl(p)} target="_blank" className="ml-2 text-[13px] text-rosa-700 hover:underline">ver ↗</Link>}
                  </td>
                  <td className="text-[14px] text-tinta-700">{new Intl.DateTimeFormat('es-GT', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Guatemala' }).format(new Date(p.publish_at))}</td>
                  <td className="text-[14px]">{live ? 'Sí' : scheduled && p.status === 'publicado' ? 'Programada' : expired ? 'Vencida' : 'No'}</td>
                  <td><PostRowActions id={p.id} status={p.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
