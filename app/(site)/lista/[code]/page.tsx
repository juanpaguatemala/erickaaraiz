import type { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import { PageHero } from '@/components/PageHero';
import { SharedWishItem } from '@/components/SharedWishlist';
import { getProductsByIds, getSettings } from '@/lib/data';
import { serviceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const getList = cache(async (code: string) => {
  if (!/^[a-z0-9]{6,16}$/.test(code)) return null;
  const db = serviceClient();
  const [{ data: list }, { data: gifts }] = await Promise.all([
    db.from('wishlists').select('id, name, product_ids').eq('id', code).maybeSingle(),
    db.from('wishlist_gifts').select('product_id').eq('wishlist_id', code),
  ]);
  if (!list) return null;
  return { name: list.name as string, ids: list.product_ids as string[], gifted: new Set((gifts ?? []).map((g) => g.product_id as string)) };
});

export async function generateMetadata({ params }: PageProps<'/lista/[code]'>): Promise<Metadata> {
  const { code } = await params;
  const list = await getList(code);
  return {
    title: list ? `Lista de deseos: ${list.name}` : 'Lista de deseos',
    description: 'Mira mi lista de deseos en la tienda de Ericka y regálame algo que me encanta.',
    robots: { index: false },
  };
}

export default async function SharedWishlistPage({ params }: PageProps<'/lista/[code]'>) {
  const { code } = await params;
  const list = await getList(code);
  if (!list) {
    return (
      <div className="contenedor max-w-2xl pt-16 text-center md:pt-24">
        <h1 className="text-[40px]">No encontramos esta lista</h1>
        <p className="mt-4 text-tinta-700">Revisa que el enlace esté completo o pide que te lo envíen de nuevo.</p>
        <Link href="/tienda" className="btn-suave mt-8">Ir a la tienda</Link>
      </div>
    );
  }
  const [products, settings] = await Promise.all([getProductsByIds(list.ids), getSettings()]);
  const pending = products.filter((p) => !list.gifted.has(p.id)).length;

  return (
    <>
      <PageHero
        title={list.name}
        subtitle={
          products.length
            ? `${pending === 0 ? 'Ya regalaron todo lo de esta lista.' : `${pending} ${pending === 1 ? 'producto disponible' : 'productos disponibles'} para regalar.`} Agrégalo al carrito y, cuando lo compres, márcalo como «Ya lo compré» para que nadie lo repita.`
            : undefined
        }
      />
      <div className="contenedor pt-10">
        {products.length === 0 ? (
          <p className="text-center text-tinta-700">Los productos de esta lista ya no están disponibles en la tienda.</p>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <SharedWishItem key={p.id} code={code} product={p} pricing={settings.commerce} gifted={list.gifted.has(p.id)} />
            ))}
          </ul>
        )}
        <p className="mt-12 text-center text-[15px] text-tinta-700">
          ¿Quieres hacer tu propia lista? Toca el corazón en los productos de la <Link href="/tienda" className="text-rosa-700 underline underline-offset-4">tienda</Link>.
        </p>
      </div>
    </>
  );
}
