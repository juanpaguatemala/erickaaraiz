import Link from 'next/link';
import { Card, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { feedConfigured } from '@/lib/providers/feed';
import { recurrenteConfigured } from '@/lib/recurrente';

export default async function Dashboard() {
  const { db } = await requireAdmin();
  const count = async (table: string, f?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    let q = db.from(table).select('*', { count: 'exact', head: true });
    if (f) q = f(q);
    return (await q).count ?? 0;
  };
  const [paid, pending, products, featured, messages, inquiries, photos] = await Promise.all([
    count('orders', (q) => q.eq('status', 'pagado')),
    count('orders', (q) => q.eq('status', 'pendiente')),
    count('products', (q) => q.eq('active', true)),
    count('products', (q) => q.not('featured_rank', 'is', null)),
    count('contact_messages', (q) => q.eq('read', false)),
    count('brand_inquiries', (q) => q.eq('status', 'nuevo')),
    count('gallery_photos'),
  ]);

  const stats = [
    { label: 'Pedidos pagados por enviar', value: paid, href: '/admin/pedidos?estado=pagado' },
    { label: 'Pedidos esperando pago', value: pending, href: '/admin/pedidos?estado=pendiente' },
    { label: 'Mensajes sin leer', value: messages, href: '/admin/mensajes' },
    { label: 'Propuestas de marcas nuevas', value: inquiries, href: '/admin/mensajes#marcas' },
    { label: 'Productos activos', value: products, href: '/admin/productos' },
    { label: 'Fotos en la galería', value: photos, href: '/admin/galeria' },
  ];

  const pendingSetup = [
    !recurrenteConfigured() && 'Agregar las llaves de Recurrente en Vercel para activar los pagos.',
    featured < 6 && `Elegir ${6 - featured} producto(s) más para «Los favoritos del momento».`,
    !feedConfigured() && 'Catálogo en modo manual: importa productos con CSV. Cuando CompraYa GT entregue un feed autorizado, se configura COMPRAYA_FEED_URL.',
  ].filter(Boolean) as string[];

  return (
    <>
      <PageTitle title="Resumen" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl border border-beige-100 bg-white p-5 hover:border-rosa-200">
            <p className="font-serif text-[40px] leading-none text-tinta-900">{s.value}</p>
            <p className="mt-2 text-[15px] text-tinta-700">{s.label}</p>
          </Link>
        ))}
      </div>
      {pendingSetup.length > 0 && (
        <Card title="Pendientes de configuración" className="mt-6">
          <ul className="list-disc space-y-2 pl-5 text-[15px] text-tinta-700">{pendingSetup.map((p) => <li key={p}>{p}</li>)}</ul>
        </Card>
      )}
    </>
  );
}
