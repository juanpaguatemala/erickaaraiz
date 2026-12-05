import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToCartButton, ProductImage } from '@/components/ProductCard';
import { WishButton } from '@/components/WishButton';
import { getProductBySlug, getSettings } from '@/lib/data';
import { formatGTQ } from '@/lib/format';
import { formatDescription } from '@/lib/description';
import { transferEnabled } from '@/lib/payments';
import { ProductExtras } from '@/components/ProductExtras';
import { PrelovedNote } from '@/components/PrelovedNote';
import { isPreloved } from '@/lib/preloved';
import { unitPrice } from '@/lib/pricing';
import { AVAILABILITY_LABEL } from '@/lib/types';

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<'/tienda/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  return p ? { title: p.name, description: p.description?.slice(0, 160), openGraph: { images: p.images.slice(0, 1) } } : { title: 'Producto' };
}

export default async function ProductPage({ params }: PageProps<'/tienda/[slug]'>) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSettings()]);
  if (!product) notFound();
  const pricing = settings.commerce;

  return (
    <div className="contenedor pt-8 md:pt-12">
      <nav aria-label="Ruta" className="text-[14px] text-tinta-700">
        <Link href="/tienda" className="hover:text-rosa-700">Tienda</Link>
        {product.category_name && (
          <> <span aria-hidden="true">/</span> <Link href={`/tienda?category=${product.category_slug}`} className="hover:text-rosa-700">{product.category_name}</Link></>
        )}
      </nav>
      <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-16">
        <div className="grid gap-3">
          <ProductImage src={product.images[0]} alt={product.name} className="aspect-square w-full rounded-3xl" />
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.slice(1, 5).map((src) => (
                <ProductImage key={src} src={src} alt={product.name} className="aspect-square w-full rounded-xl" />
              ))}
            </div>
          )}
        </div>
        <div>
          <h1 className="text-[clamp(32px,4.5vw,48px)]">{product.name}</h1>
          <p className="mt-4 font-serif text-[34px] text-tinta-900">{formatGTQ(unitPrice(product.provider_price, product.sale_price, pricing))}</p>
          <p className={`mt-1 ${product.availability === 'agotado' ? 'text-rosa-700' : 'text-tinta-700'}`}>{AVAILABILITY_LABEL[product.availability]}</p>
          <div className="mt-8 grid max-w-sm gap-3"><AddToCartButton product={product} /><WishButton product={product} variant="full" /></div>
          <p className="mt-4 text-[15px] text-tinta-700">
            Recoge gratis en zona 13 o recíbelo por Forza o Cargo Expreso
            {settings.shipping.freeShippingFrom > 0 && <>. Envío gratis en compras desde {formatGTQ(settings.shipping.freeShippingFrom)}</>}.
          </p>
          {transferEnabled(settings.payments) && settings.payments.transferDiscount > 0 && (
            <p className="mt-2 text-[15px] text-ciruela-700">Paga por transferencia y obtén {settings.payments.transferDiscount} % de descuento.</p>
          )}
          {isPreloved(product.category_slug, product.category_name) && <PrelovedNote className="mt-8" />}
          <ProductExtras productName={product.name} whatsapp={settings.payments.whatsapp} />
          {product.description && (
            <div className="mt-10 border-t border-beige-100 pt-8">
              <h2 className="text-[24px]">Descripción</h2>
              <div className="texto mt-3 grid gap-2.5 text-tinta-700">
                {formatDescription(product.description).map((b, i) =>
                  b.kind === 'heading' ? (
                    <h3 key={i} className="mt-4 font-serif text-[20px] text-ciruela-800 first:mt-0">{b.text}</h3>
                  ) : b.kind === 'item' ? (
                    <p key={i}><strong className="font-medium text-ciruela-800">{b.label}:</strong> {b.text}</p>
                  ) : (
                    <p key={i}>{b.text}</p>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
