'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart';
import { WishButton } from '@/components/WishButton';
import { formatGTQ } from '@/lib/format';
import { unitPrice, type PricingConfig } from '@/lib/pricing';
import { AVAILABILITY_LABEL, type Product } from '@/lib/types';

export function ProductImage({ src, alt, className = '' }: { src?: string | null; alt: string; className?: string }) {
  if (!src) {
    return (
      <div className={`grid place-items-center bg-gradient-to-b from-rosa-100 to-champagne-200 ${className}`} aria-hidden="true">
        <span className="font-script text-5xl text-rosa-400">E</span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}

export function AddToCartButton({ product, className = 'btn-primario w-full' }: { product: Product; className?: string }) {
  const { add } = useCart();
  const soldOut = product.availability === 'agotado';
  return (
    <button
      type="button"
      className={className}
      disabled={soldOut}
      onClick={() =>
        add({ productId: product.id, slug: product.slug, name: product.name, image: product.images[0] ?? null, providerPrice: product.provider_price, fixedPrice: product.sale_price })
      }
    >
      {soldOut ? 'Agotado' : 'Agregar al carrito'}
    </button>
  );
}

export function ProductCard({ product, pricing }: { product: Product; pricing: PricingConfig }) {
  const avail = product.availability;
  return (
    <article className="tarjeta group flex flex-col p-3 sm:p-4">
      <div className="relative">
        <Link href={`/tienda/${product.slug}`} className="block overflow-hidden rounded-2xl bg-rosa-100">
          <ProductImage src={product.images[0]} alt={product.name} className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-[1.03]" />
        </Link>
        <div className="absolute right-2.5 top-2.5"><WishButton product={product} /></div>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-4">
        <h3 className="font-sans text-[16px] font-medium leading-snug text-ciruela-800">
          <Link href={`/tienda/${product.slug}`} className="hover:text-rosa-700">{product.name}</Link>
        </h3>
        <p className="mt-1.5 font-serif text-[22px] text-ciruela-700">{formatGTQ(unitPrice(product.provider_price, product.sale_price, pricing))}</p>
        <p className={`mt-0.5 text-[13px] ${avail === 'agotado' ? 'text-rosa-600' : 'text-tinta-700/80'}`}>
          {AVAILABILITY_LABEL[avail]}
        </p>
        <div className="mt-auto grid grid-cols-1 gap-2 pt-4 sm:grid-cols-2">
          <Link href={`/tienda/${product.slug}`} className="btn-suave px-4 py-2.5 text-[14px]">Ver producto</Link>
          <AddToCartButton product={product} className="btn-primario px-4 py-2.5 text-[14px]" />
        </div>
      </div>
    </article>
  );
}
