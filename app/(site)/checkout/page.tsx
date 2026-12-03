import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/CheckoutForm';
import { PageHero } from '@/components/PageHero';
import { getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Pago', robots: { index: false } };

export default async function CheckoutPage() {
  const { commerce, shipping, payments } = await getSettings();
  return (
    <>
      <PageHero title="Finalizar" script="compra" />
      <div className="contenedor pt-10">
        <CheckoutForm pricing={commerce} shipping={shipping} payments={payments} />
      </div>
    </>
  );
}
