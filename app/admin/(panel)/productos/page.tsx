import Link from 'next/link';
import { CsvImport } from '@/components/admin/CsvImport';
import { ProductTable } from '@/components/admin/ProductTable';
import { Card, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { formatGTQ } from '@/lib/format';
import { mergeSettings } from '@/lib/settings';
import { unitPrice } from '@/lib/pricing';
import { AVAILABILITY_LABEL, type Availability } from '@/lib/types';

const PAGE = 500;

export default async function AdminProducts({ searchParams }: PageProps<'/admin/productos'>) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 80) : '';
  const page = Math.max(1, Number(sp.page) || 1);

  let query = db
    .from('products')
    .select('id, name, provider_price, sale_price, availability, active, featured_rank, images, category_id, category:product_categories(name)', { count: 'exact' })
    .order('updated_at', { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (q) query = query.ilike('name', `%${q.replace(/[%_,()]/g, ' ')}%`);

  const [{ data, count }, { data: settingsRows }, { data: featuredRows }, { data: catRows }] = await Promise.all([
    query,
    db.from('site_settings').select('key, value'),
    db.from('products').select('id, name, featured_rank').not('featured_rank', 'is', null).order('featured_rank'),
    db.from('product_categories').select('id, name').order('sort_order').order('name'),
  ]);
  const pricing = mergeSettings(settingsRows).commerce;
  const rows = (data ?? []) as unknown as { id: string; name: string; provider_price: number; sale_price: number | null; availability: Availability; active: boolean; featured_rank: number | null; images: string[]; category_id: number | null; category: { name: string } | null }[];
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
            <ProductTable
              key={`${q}-${page}`}
              categories={(catRows ?? []) as { id: number; name: string }[]}
              rows={rows.map((p) => ({
                id: p.id,
                name: p.name,
                category: p.category?.name ?? 'Sin categoría',
                categoryId: p.category_id,
                fixedPrice: p.sale_price == null ? null : Number(p.sale_price),
                markupPrice: formatGTQ(unitPrice(Number(p.provider_price), null, pricing)),
                image: p.images[0] ?? null,
                provider: formatGTQ(Number(p.provider_price)),
                sale: formatGTQ(unitPrice(Number(p.provider_price), p.sale_price == null ? null : Number(p.sale_price), pricing)),
                fixed: p.sale_price != null,
                status: p.active ? AVAILABILITY_LABEL[p.availability] : 'Oculto',
                featuredRank: p.featured_rank,
              }))}
            />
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
