import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/CheckoutForm';
import { getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Pago', robots: { index: false } };

export default async function CheckoutPage() {
  const { commerce } = await getSettings();
  return (
    <div className="contenedor pt-10 md:pt-16">
      <h1 className="mb-10 text-[clamp(40px,6vw,64px)] italic">Finalizar compra</h1>
      <CheckoutForm pricing={commerce} />
    </div>
  );
}
