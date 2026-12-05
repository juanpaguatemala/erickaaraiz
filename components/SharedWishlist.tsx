'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Gift } from 'lucide-react';
import { setWishGift } from '@/app/actions';
import { AddToCartButton, ProductImage } from '@/components/ProductCard';
import { formatGTQ } from '@/lib/format';
import { unitPrice, type PricingConfig } from '@/lib/pricing';
import { AVAILABILITY_LABEL, type Product } from '@/lib/types';

export function SharedWishItem({ code, product, pricing, gifted: initial }: { code: string; product: Product; pricing: PricingConfig; gifted: boolean }) {
  const [gifted, setGifted] = useState(initial);
  const [mine, setMine] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const toggle = (value: boolean) =>
    start(async () => {
      setMsg(null);
      const res = await setWishGift(code, product.id, value);
      if (res.ok) {
        setGifted(value);
        setMine(value);
      } else setMsg(res.message ?? 'No se pudo guardar.');
    });

  return (
    <li className={`tarjeta flex flex-col p-3 sm:p-4 ${gifted ? 'opacity-80' : ''}`}>
      <Link href={`/tienda/${product.slug}`} className="relative block overflow-hidden rounded-2xl bg-rosa-100">
        <ProductImage src={product.images[0]} alt={product.name} className={`aspect-[4/5] w-full ${gifted ? 'grayscale-[40%]' : ''}`} />
        {gifted && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[13px] font-medium text-ciruela-700 shadow-sm">
            <Gift className="h-4 w-4" /> Ya regalado
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col px-1 pt-4">
        <h3 className="font-sans text-[16px] font-medium leading-snug text-ciruela-800">
          <Link href={`/tienda/${product.slug}`} className="hover:text-rosa-700">{product.name}</Link>
        </h3>
        <p className="mt-1.5 font-serif text-[22px] text-ciruela-700">{formatGTQ(unitPrice(product.provider_price, product.sale_price, pricing))}</p>
        <p className="text-[13px] text-tinta-700/80">{AVAILABILITY_LABEL[product.availability]}</p>
        <div className="mt-auto grid gap-2 pt-4">
          {!gifted && <AddToCartButton product={product} className="btn-primario px-4 py-2.5 text-[14px]" />}
          {gifted ? (
            mine ? (
              <button type="button" onClick={() => toggle(false)} disabled={pending} className="text-[14px] text-rosa-700 underline underline-offset-4">
                Deshacer «ya lo compré»
              </button>
            ) : (
              <p className="text-center text-[14px] text-tinta-700">Alguien ya lo regaló.</p>
            )
          ) : (
            <button type="button" onClick={() => toggle(true)} disabled={pending} className="btn-suave gap-2 px-4 py-2.5 text-[14px]">
              <Gift className="h-4 w-4" /> {pending ? 'Guardando…' : 'Ya lo compré'}
            </button>
          )}
          {msg && <p className="text-[13px] text-rosa-700">{msg}</p>}
        </div>
      </div>
    </li>
  );
}
