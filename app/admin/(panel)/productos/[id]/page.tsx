import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductForm, type AdminProduct } from '@/components/admin/ProductForm';
import { PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { mergeSettings } from '@/lib/settings';

export default async function EditProduct({ params }: PageProps<'/admin/productos/[id]'>) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { db } = await requireAdmin();
  const [{ data: product }, { data: cats }, { data: s }] = await Promise.all([
    db.from('products').select('*').eq('id', id).maybeSingle(),
    db.from('product_categories').select('*').order('sort_order'),
    db.from('site_settings').select('key, value'),
  ]);
  if (!product) notFound();
  return (
    <>
      <Link href="/admin/productos" className="text-[14px] text-rosa-700">Volver a productos</Link>
      <PageTitle title="Editar producto" />
      <ProductForm product={{ ...(product as AdminProduct), provider_price: Number(product.provider_price), sale_price: product.sale_price == null ? null : Number(product.sale_price) }} categories={cats ?? []} pricing={mergeSettings(s).commerce} />
    </>
  );
}
