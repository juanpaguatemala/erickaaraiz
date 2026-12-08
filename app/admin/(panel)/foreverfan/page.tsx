import Link from 'next/link';
import { FFNav } from '@/components/admin/foreverfan/FFNav';
import { Card, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

function Stat({ label, value, href }: { label: string; value: number | string; href?: string }) {
  const inner = (
    <>
      <span className="block font-serif text-[34px] leading-none text-ciruela-800 tabular-nums">{value}</span>
      <span className="mt-2 block text-[14px] text-tinta-700">{label}</span>
    </>
  );
  return href ? <Link href={href} className="rounded-2xl bg-white p-5 ring-1 ring-beige-100 hover:ring-rosa-300">{inner}</Link> : <div className="rounded-2xl bg-white p-5 ring-1 ring-beige-100">{inner}</div>;
}

export default async function FFDashboard() {
  const { db } = await requireAdmin();
  const since30 = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const since7 = new Date(Date.now() - 7 * 86400000).toISOString();
  const [members, members7, travel, marketing, memories, pending, posts, metrics] = await Promise.all([
    db.from('ff_members').select('id', { count: 'exact', head: true }),
    db.from('ff_members').select('id', { count: 'exact', head: true }).gte('created_at', since7),
    db.from('ff_members').select('id', { count: 'exact', head: true }).eq('wants_travel', true),
    db.from('ff_members').select('id', { count: 'exact', head: true }).eq('marketing_consent', true),
    db.from('ff_memories').select('id', { count: 'exact', head: true }),
    db.from('ff_memories').select('id', { count: 'exact', head: true }).eq('status', 'pendiente'),
    db.from('ff_posts').select('kind, slug, title, status'),
    db.from('ff_metrics').select('day, metric, count').gte('day', since30).limit(5000),
  ]);
  const rows = metrics.data ?? [];
  const sum = (pred: (m: string) => boolean) => rows.filter((r) => pred(r.metric)).reduce((n, r) => n + r.count, 0);
  const visits = sum((m) => m.startsWith('visita'));
  const portal = sum((m) => m === 'visita:portal');
  const clicks = sum((m) => m.startsWith('clic:'));
  const titleOf = new Map((posts.data ?? []).map((p) => [`${p.kind}:${p.slug}`, p.title]));
  const byMetric = new Map<string, number>();
  for (const r of rows) byMetric.set(r.metric, (byMetric.get(r.metric) ?? 0) + r.count);
  const topPosts = [...byMetric].filter(([m]) => /^visita:(alerta|tip|curiosidad|historia):/.test(m)).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const topClicks = [...byMetric].filter(([m]) => m.startsWith('clic:')).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const published = (posts.data ?? []).filter((p) => p.status === 'publicado').length;

  return (
    <>
      <PageTitle title="Forever Fan" />
      <FFNav />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Visitas (30 días)" value={visits} />
        <Stat label="Visitas a la portada (30 días)" value={portal} />
        <Stat label="Miembros registrados" value={members.count ?? 0} href="/admin/foreverfan/comunidad" />
        <Stat label="Nuevos (7 días)" value={members7.count ?? 0} href="/admin/foreverfan/comunidad" />
        <Stat label="Interesados en viajar" value={travel.count ?? 0} href="/admin/foreverfan/comunidad?viaje=1" />
        <Stat label="Aceptan noticias y promociones" value={marketing.count ?? 0} />
        <Stat label="Recuerdos enviados" value={memories.count ?? 0} href="/admin/foreverfan/recuerdos" />
        <Stat label="Recuerdos por aprobar" value={pending.count ?? 0} href="/admin/foreverfan/recuerdos" />
        <Stat label="Publicaciones activas" value={published} href="/admin/foreverfan/publicaciones" />
        <Stat label="Clics a enlaces oficiales (30 días)" value={clicks} />
      </div>
      <p className="mt-3 text-[13px] text-tinta-700">Cifras reales desde el lanzamiento. Las visitas se cuentan una vez por sesión del navegador.</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Publicaciones más visitadas (30 días)">
          {topPosts.length === 0 ? <p className="text-tinta-700">Aún no hay visitas registradas.</p> : (
            <ol className="grid gap-2 text-[15px]">
              {topPosts.map(([m, n]) => {
                const key = m.replace(/^visita:/, '');
                return <li key={m} className="flex justify-between gap-3"><span>{titleOf.get(key) ?? key}</span><span className="tabular-nums text-tinta-700">{n}</span></li>;
              })}
            </ol>
          )}
        </Card>
        <Card title="Clics a enlaces oficiales (30 días)">
          {topClicks.length === 0 ? <p className="text-tinta-700">Aún no hay clics registrados.</p> : (
            <ol className="grid gap-2 text-[15px]">
              {topClicks.map(([m, n]) => <li key={m} className="flex justify-between gap-3"><span>{m.replace(/^clic:/, '')}</span><span className="tabular-nums text-tinta-700">{n}</span></li>)}
            </ol>
          )}
        </Card>
      </div>
      <Card title="Exportar a CSV" className="mt-6">
        <div className="flex flex-wrap gap-3">
          <a href="/admin/foreverfan/exportar?tipo=comunidad" className="btn-suave">Comunidad</a>
          <a href="/admin/foreverfan/exportar?tipo=recuerdos" className="btn-suave">Recuerdos</a>
          <a href="/admin/foreverfan/exportar?tipo=estadisticas" className="btn-suave">Estadísticas diarias</a>
        </div>
      </Card>
    </>
  );
}
