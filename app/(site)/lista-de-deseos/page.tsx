import type { Metadata } from 'next';
import { PageHero } from '@/components/PageHero';
import { WishlistView } from '@/components/WishlistView';

export const metadata: Metadata = { title: 'Mi lista de deseos', robots: { index: false } };

export default function WishlistPage() {
  return (
    <>
      <PageHero title="Mi lista de" script="deseos" subtitle="Guarda lo que te gusta y comparte tu lista por WhatsApp o por correo." />
      <div className="contenedor pt-10">
        <WishlistView />
      </div>
    </>
  );
}
