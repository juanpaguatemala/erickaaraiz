import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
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
        {settings.semilla.enabled !== 'no' && (
          <Link
            href="/semilla-mia"
            className="mb-10 flex items-center gap-5 rounded-3xl border border-[#e5dcc6] bg-[#fbf6ea] p-4 pr-6 transition-colors hover:border-[#8fb36a] sm:p-5"
          >
            <Image src="/semilla-mia/logo.webp" alt="" width={88} height={88} className="h-16 w-16 shrink-0 rounded-2xl sm:h-[88px] sm:w-[88px]" />
            <span className="flex-1">
              <span className="block font-serif text-[22px] text-[#2f4a17] sm:text-[26px]">Semilla Mía</span>
              <span className="block text-[15px] text-[#3d3424]">Snacks naturales: maní, gomitas, habas, macadamia y marañón, por bolsa o por libra.</span>
            </span>
            <span className="hidden rounded-full bg-[#2f6b1f] px-5 py-2.5 text-[15px] font-medium text-white sm:inline-block">Hacer pedido</span>
          </Link>
        )}
        <Suspense>
          <ShopBrowser categories={categories} pricing={settings.commerce} />
        </Suspense>
      </div>
    </>
  );
}
