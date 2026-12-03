import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHero } from '@/components/PageHero';
import { ShopBrowser } from '@/components/ShopBrowser';
import { getProductCategories, getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Tienda', description: 'Belleza, accesorios, bolsos, cuidado personal y organización, con envío a toda Guatemala.' };

export default async function ShopPage() {
  const [settings, categories] = await Promise.all([getSettings(), getProductCategories()]);
  return (
    <>
      <PageHero
        title="Mi"
        script="tienda"
        subtitle={`Precios en quetzales. Recoge gratis en zona 13 o recibe en toda Guatemala${settings.shipping.freeShippingFrom > 0 ? `, con envío gratis desde Q${settings.shipping.freeShippingFrom}` : ''}.`}
      />
      <div className="contenedor pt-10">
        <Suspense>
          <ShopBrowser categories={categories} pricing={settings.commerce} />
        </Suspense>
      </div>
    </>
  );
}
