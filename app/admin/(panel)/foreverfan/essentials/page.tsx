import { FFNav } from '@/components/admin/foreverfan/FFNav';
import { EssentialsPicker, type PickerProduct } from '@/components/admin/foreverfan/EssentialsPicker';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Card, PageTitle } from '@/components/admin/ui';
import { saveFFEssentials } from '@/app/admin/foreverfan-actions';
import { requireAdmin } from '@/lib/admin-auth';
import { getFFSettings } from '@/lib/foreverfan-data';

export const dynamic = 'force-dynamic';

type Row = { id: string; name: string; images: string[] | null; category: { name: string } | null };

export default async function FFEssentialsAdmin({ searchParams }: PageProps<'/admin/foreverfan/essentials'>) {
  const { db } = await requireAdmin();
  const [s, sp, { data }] = await Promise.all([
    getFFSettings(),
    searchParams,
    db.from('products').select('id, name, images, category:product_categories(name)').eq('active', true).order('name').limit(2000),
  ]);
  const products: PickerProduct[] = ((data ?? []) as unknown as Row[]).map((r) => ({
    id: r.id,
    name: r.name,
    image: r.images?.[0] ?? null,
    category: r.category?.name ?? null,
  }));
  const initial = s.essentials.split(',').filter(Boolean);

  return (
    <>
      <PageTitle title="Forever Fan · Fan Essentials" />
      <FFNav />
      {sp.ok && <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800">Selección guardada. Ya se ve en la página.</p>}
      <form action={saveFFEssentials} className="grid gap-6">
        <Card title="Productos para el concierto">
          <p className="mb-5 text-[14px] text-tinta-700">
            Elige hasta 12 productos de la tienda. Se muestran en este orden en la sección Fan Essentials, con su precio y el botón para agregar al carrito. Si un producto se desactiva en la tienda, desaparece de aquí solo.
          </p>
          <EssentialsPicker products={products} initial={initial} />
        </Card>
        <div><SubmitButton>Guardar selección</SubmitButton></div>
      </form>
    </>
  );
}
