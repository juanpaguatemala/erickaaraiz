import type { Metadata } from 'next';
import { CartView } from '@/components/CartView';
import { getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Carrito de compras', robots: { index: false } };

export default async function CartPage() {
  const { commerce } = await getSettings();
  return (
    <div className="contenedor pt-10 md:pt-16">
      <h1 className="mb-10 text-[clamp(40px,6vw,64px)] italic">Tu carrito</h1>
      <CartView pricing={commerce} />
    </div>
  );
}
