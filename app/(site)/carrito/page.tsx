import type { Metadata } from 'next';
import { CartView } from '@/components/CartView';
import { PageHero } from '@/components/PageHero';
import { getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Carrito de compras', robots: { index: false } };

export default async function CartPage() {
  const { commerce, shipping } = await getSettings();
  return (
    <>
      <PageHero title="Tu" script="carrito" />
      <div className="contenedor pt-10">
        <CartView pricing={commerce} shipping={shipping} />
      </div>
    </>
  );
}
