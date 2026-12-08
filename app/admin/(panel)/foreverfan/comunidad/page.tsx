import Link from 'next/link';
import { FFNav } from '@/components/admin/foreverfan/FFNav';
import { PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { FF_INTERESTS } from '@/lib/foreverfan';

export const dynamic = 'force-dynamic';

export default async function FFCommunityAdmin({ searchParams }: PageProps<'/admin/foreverfan/comunidad'>) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  let q = db.from('ff_members').select('*', { count: 'exact' }).order('created_at', { ascending: false }).limit(500);
  if (sp.viaje === '1') q = q.eq('wants_travel', true);
  if (sp.gt === '1') q = q.eq('wants_gt_events', true);
  if (sp.noticias === '1') q = q.eq('marketing_consent', true);
  if (typeof sp.entradas === 'string' && ['si', 'no', 'pendiente'].includes(sp.entradas)) q = q.eq('has_tickets', sp.entradas);
  if (typeof sp.interes === 'string' && FF_INTERESTS.includes(sp.interes)) q = q.contains('interests', [sp.interes]);
  const { data, count } = await q;
  const chip = (label: string, key: string, value: string) => {
    const active = sp[key] === value;
    const params = new URLSearchParams(Object.entries(sp).filter(([, v]) => typeof v === 'string') as [string, string][]);
    if (active) params.delete(key); else params.set(key, value);
    return (
      <Link key={key + value} href={`/admin/foreverfan/comunidad?${params}`} className={`rounded-full px-3.5 py-1.5 text-[13px] ${active ? 'bg-ciruela-700 text-white' : 'bg-white text-tinta-700 ring-1 ring-beige-100'}`}>
        {label}
      </Link>
    );
  };

  return (
    <>
      <PageTitle title="Forever Fan · Comunidad">
        <a href="/admin/foreverfan/exportar?tipo=comunidad" className="btn-suave">Exportar CSV</a>
      </PageTitle>
      <FFNav />
      <div className="mb-5 flex flex-wrap gap-2">
        {chip('Quieren viajar', 'viaje', '1')}
        {chip('Actividades en Guatemala', 'gt', '1')}
        {chip('Aceptan noticias', 'noticias', '1')}
        {chip('Ya tienen entradas', 'entradas', 'si')}
        {chip('Buscan entradas', 'entradas', 'pendiente')}
        {FF_INTERESTS.map((i) => chip(i, 'interes', i))}
      </div>
      <p className="mb-3 text-[14px] text-tinta-700">{count ?? 0} miembros con estos filtros.</p>
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-beige-100">
        <table className="w-full min-w-[900px] text-left text-[14px]">
          <thead className="border-b border-beige-100 text-[13px] text-tinta-700">
            <tr><th className="px-4 py-3 font-medium">Nombre</th><th className="font-medium">Contacto</th><th className="font-medium">Lugar</th><th className="font-medium">Intereses</th><th className="font-medium">Entradas</th><th className="font-medium">Viaje / GT</th><th className="font-medium">Noticias</th><th className="font-medium">Registro</th></tr>
          </thead>
          <tbody className="divide-y divide-beige-100">
            {(data ?? []).map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-2.5 font-medium">{m.full_name}</td>
                <td>{m.email}<br /><span className="text-tinta-700">{m.whatsapp}</span></td>
                <td>{[m.city, m.country].filter(Boolean).join(', ')}</td>
                <td className="max-w-[220px]">{(m.interests as string[]).join(', ')}</td>
                <td>{m.has_tickets === 'si' ? 'Sí' : m.has_tickets === 'pendiente' ? 'Buscando' : m.has_tickets === 'no' ? 'No' : '—'}</td>
                <td>{m.wants_travel ? 'Viaje' : ''}{m.wants_travel && m.wants_gt_events ? ' · ' : ''}{m.wants_gt_events ? 'GT' : ''}</td>
                <td>{m.marketing_consent ? 'Sí' : 'No'}</td>
                <td className="text-tinta-700">{new Intl.DateTimeFormat('es-GT', { dateStyle: 'medium', timeZone: 'America/Guatemala' }).format(new Date(m.created_at))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
