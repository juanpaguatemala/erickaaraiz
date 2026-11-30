import Link from 'next/link';
import { ProductForm } from '@/components/admin/ProductForm';
import { PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { mergeSettings } from '@/lib/settings';

export default async function NewProduct() {
  const { db } = await requireAdmin();
  const [{ data: cats }, { data: s }] = await Promise.all([db.from('product_categories').select('*').order('sort_order'), db.from('site_settings').select('key, value')]);
  return (
    <>
      <Link href="/admin/productos" className="text-[14px] text-rosa-700">Volver a productos</Link>
      <PageTitle title="Nuevo producto" />
      <ProductForm categories={cats ?? []} pricing={mergeSettings(s).commerce} />
    </>
  );
}
