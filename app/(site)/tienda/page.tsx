import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShopBrowser } from '@/components/ShopBrowser';
import { getProductCategories, getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Tienda', description: 'Belleza, accesorios, bolsos, cuidado personal y organización, con envío a toda Guatemala.' };

export default async function ShopPage() {
  const [settings, categories] = await Promise.all([getSettings(), getProductCategories()]);
  return (
    <div className="contenedor pt-10 md:pt-16">
      <h1 className="text-[clamp(44px,7vw,80px)] italic">Tienda</h1>
      <p className="mt-4 max-w-xl text-tinta-700">
        Precios en quetzales. Envío a toda Guatemala por Q{settings.commerce.shippingFee}
        {settings.commerce.shippingMode === 'por_pedido' ? ' por pedido' : ' por producto'}.
      </p>
      <div className="mt-10">
        <Suspense>
          <ShopBrowser categories={categories} pricing={settings.commerce} />
        </Suspense>
      </div>
    </div>
  );
}
