import Link from 'next/link';
import { setFeatured } from '@/app/admin/actions';
import { CsvImport } from '@/components/admin/CsvImport';
import { Card, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { formatGTQ } from '@/lib/format';
import { mergeSettings } from '@/lib/settings';
import { unitPrice } from '@/lib/pricing';
import { AVAILABILITY_LABEL, type Availability } from '@/lib/types';

const PAGE = 25;

export default async function AdminProducts({ searchParams }: PageProps<'/admin/productos'>) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 80) : '';
  const page = Math.max(1, Number(sp.page) || 1);

  let query = db
    .from('products')
    .select('id, name, provider_price, sale_price, availability, active, featured_rank, images, category:product_categories(name)', { count: 'exact' })
    .order('updated_at', { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (q) query = query.ilike('name', `%${q.replace(/[%_,()]/g, ' ')}%`);

  const [{ data, count }, { data: settingsRows }, { data: featuredRows }] = await Promise.all([
    query,
    db.from('site_settings').select('key, value'),
    db.from('products').select('id, name, featured_rank').not('featured_rank', 'is', null).order('featured_rank'),
  ]);
  const pricing = mergeSettings(settingsRows).commerce;
  const rows = (data ?? []) as unknown as { id: string; name: string; provider_price: number; sale_price: number | null; availability: Availability; active: boolean; featured_rank: number | null; images: string[]; category: { name: string } | null }[];
  const pages = Math.ceil((count ?? 0) / PAGE);
  const featuredBySlot = new Map((featuredRows ?? []).map((f) => [f.featured_rank as number, f.name as string]));

  return (
    <>
      <PageTitle title="Productos">
        <Link href="/admin/productos/nuevo" className="btn-primario">Agregar producto</Link>
      </PageTitle>

      <div className="grid gap-6">
        <Card title="Los favoritos del momento">
          <p className="mb-4 text-[15px] text-tinta-700">Elige la posición desde la lista de productos. El sitio no dice que son los más vendidos.</p>
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <li key={n} className="rounded-xl bg-beige-50 px-4 py-3 text-[15px]">
                <span className="mr-2 text-tinta-700/70">{n}.</span>
                {featuredBySlot.get(n) ?? <span className="text-tinta-700/60">Libre</span>}
              </li>
            ))}
          </ol>
        </Card>

        <Card title="Importar desde CSV">
          <CsvImport />
        </Card>

        <Card>
          <form className="mb-5 flex gap-2" role="search">
            <input name="q" defaultValue={q} placeholder="Buscar por nombre" className="campo max-w-sm py-2.5" aria-label="Buscar productos" />
            <button className="btn-suave py-2.5">Buscar</button>
          </form>
          {rows.length === 0 ? (
            <p className="text-tinta-700">{q ? 'No hay productos con ese nombre.' : 'Aún no hay productos. Agrégalos uno por uno o importa un CSV.'}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-[15px]">
                <thead className="border-b border-beige-100 text-[13px] text-tinta-700">
                  <tr><th className="py-2 font-medium">Producto</th><th className="font-medium">Proveedor</th><th className="font-medium">Venta</th><th className="font-medium">Estado</th><th className="font-medium">Favorito</th></tr>
                </thead>
                <tbody className="divide-y divide-beige-100">
                  {rows.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-3">
                        <Link href={`/admin/productos/${p.id}`} className="flex items-center gap-3 hover:text-rosa-700">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {p.images[0] ? <img src={p.images[0]} alt="" className="h-11 w-11 rounded-lg object-cover" /> : <span className="h-11 w-11 rounded-lg bg-beige-100" />}
                          <span><span className="line-clamp-1">{p.name}</span><span className="text-[13px] text-tinta-700/70">{p.category?.name ?? 'Sin categoría'}</span></span>
                        </Link>
                      </td>
                      <td className="tabular-nums">{formatGTQ(Number(p.provider_price))}</td>
                      <td className="tabular-nums">
                        {formatGTQ(unitPrice(Number(p.provider_price), p.sale_price == null ? null : Number(p.sale_price), pricing))}
                        {p.sale_price != null && <span className="ml-1.5 rounded-full bg-rosa-100 px-2 py-0.5 text-[11px] text-ciruela-700">fijo</span>}
                      </td>
                      <td className="text-[14px]">{p.active ? AVAILABILITY_LABEL[p.availability] : 'Oculto'}</td>
                      <td>
                        <form action={async (fd: FormData) => { 'use server'; const v = String(fd.get('rank')); await setFeatured(p.id, v ? Number(v) : null); }} className="flex items-center gap-1">
                          <select name="rank" defaultValue={p.featured_rank ?? ''} className="campo w-auto py-1.5 text-[14px]" aria-label={`Posición de ${p.name} en favoritos`}>
                            <option value="">—</option>
                            {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
                          </select>
                          <button className="rounded-full px-2 py-1 text-[13px] text-rosa-700 hover:bg-rosa-50">Aplicar</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Paginación" className="mt-5 flex items-center gap-3 text-[15px]">
              {page > 1 && <Link className="text-rosa-700" href={`?q=${encodeURIComponent(q)}&page=${page - 1}`}>Anterior</Link>}
              <span>Página {page} de {pages}</span>
              {page < pages && <Link className="text-rosa-700" href={`?q=${encodeURIComponent(q)}&page=${page + 1}`}>Siguiente</Link>}
            </nav>
          )}
        </Card>
      </div>
    </>
  );
}
