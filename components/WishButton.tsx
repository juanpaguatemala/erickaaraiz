'use client';

import { Heart } from 'lucide-react';
import { useWishlist } from '@/lib/wishlist';
import type { Product } from '@/lib/types';

/** Corazón para guardar un producto en la lista de deseos. */
export function WishButton({ product, variant = 'icon' }: { product: Product; variant?: 'icon' | 'full' }) {
  const { has, toggle, ready } = useWishlist();
  const saved = ready && has(product.id);
  const onClick = () => toggle({ productId: product.id, slug: product.slug, name: product.name, image: product.images[0] ?? null });
  const label = saved ? 'Quitar de mi lista de deseos' : 'Agregar a mi lista de deseos';

  if (variant === 'full') {
    return (
      <button type="button" onClick={onClick} aria-pressed={saved} className={`btn-suave w-full gap-2 ${saved ? 'border-rosa-400 text-rosa-700' : ''}`}>
        <Heart className={`h-4 w-4 ${saved ? 'fill-rosa-500 text-rosa-500' : ''}`} strokeWidth={1.75} />
        {saved ? 'En tu lista de deseos' : 'Agregar a mi lista de deseos'}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ciruela-700 shadow-sm backdrop-blur transition-transform hover:scale-105"
    >
      <Heart className={`h-5 w-5 ${saved ? 'fill-rosa-500 text-rosa-500' : ''}`} strokeWidth={1.75} />
    </button>
  );
}
