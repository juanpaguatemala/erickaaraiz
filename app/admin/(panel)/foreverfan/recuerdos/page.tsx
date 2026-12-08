import Link from 'next/link';
import { FFNav } from '@/components/admin/foreverfan/FFNav';
import { MemoryActions } from '@/components/admin/foreverfan/MemoryActions';
import { PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { serviceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const TABS = [
  { v: 'pendiente', l: 'Por aprobar' },
  { v: 'aprobado', l: 'Publicados' },
  { v: 'rechazado', l: 'Rechazados' },
];

export default async function FFMemoriesAdmin({ searchParams }: PageProps<'/admin/foreverfan/recuerdos'>) {
  const sp = await searchParams;
  const status = TABS.some((t) => t.v === sp.estado) ? String(sp.estado) : 'pendiente';
  const { db } = await requireAdmin();
  const { data } = await db.from('ff_memories').select('*').eq('status', status).order('created_at', { ascending: false }).limit(200);
  const svc = serviceClient();
  const rows = await Promise.all(
    (data ?? []).map(async (m) => {
      const photos = await Promise.all(
        (m.photos as string[]).map(async (p) => (p.startsWith('https://') ? p : (await svc.storage.from('ff-privado').createSignedUrl(p, 3600)).data?.signedUrl ?? null)),
      );
      return { ...m, previews: photos.filter(Boolean) as string[] };
    }),
  );

  return (
    <>
      <PageTitle title="Forever Fan · Recuerdos" />
      <FFNav />
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.v} href={`/admin/foreverfan/recuerdos?estado=${t.v}`} className={`rounded-full px-4 py-1.5 text-[14px] ${t.v === status ? 'bg-rosa-100 font-medium text-ciruela-800' : 'text-tinta-700 hover:bg-white'}`}>{t.l}</Link>
        ))}
      </div>
      {rows.length === 0 && <p className="rounded-2xl bg-white p-6 text-tinta-700 ring-1 ring-beige-100">No hay recuerdos en esta lista.</p>}
      <ul className="grid gap-5">
        {rows.map((m) => (
          <li key={m.id} className="rounded-2xl bg-white p-5 ring-1 ring-beige-100">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif text-[22px] text-ciruela-800">{m.title}{m.featured && <span className="ml-2 rounded-full bg-champagne-100 px-2 py-0.5 font-sans text-[12px]">Destacado</span>}</h3>
              <span className="text-[13px] text-tinta-700">{new Intl.DateTimeFormat('es-GT', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Guatemala' }).format(new Date(m.created_at))}</span>
            </div>
            <p className="mt-1 text-[14px] text-tinta-700">{m.name}{m.place ? ` · ${m.place}` : ''} · <span className="select-all">{m.email}</span> (privado)</p>
            <p className="mt-3 whitespace-pre-line text-[15px] text-tinta-800">{m.story}</p>
            {m.previews.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {m.previews.map((u: string) => (
                  <a key={u} href={u} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u} alt="" className="h-32 w-32 rounded-xl object-cover" />
                  </a>
                ))}
              </div>
            )}
            <div className="mt-4"><MemoryActions id={m.id} status={m.status} /></div>
          </li>
        ))}
      </ul>
    </>
  );
}
