'use client';

import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { formatGTQ } from '@/lib/format';
import { orderTotals, type PricingConfig } from '@/lib/pricing';
import { ProductImage } from './ProductCard';

export function CartSummary({ pricing }: { pricing: PricingConfig }) {
  const { items } = useCart();
  const t = orderTotals(items.map((i) => ({ providerPrice: i.providerPrice, fixedPrice: i.fixedPrice, quantity: i.quantity })), pricing);
  return (
    <dl className="grid gap-2 text-[16px]">
      <div className="flex justify-between"><dt className="text-tinta-700">Subtotal</dt><dd>{formatGTQ(t.subtotal)}</dd></div>
      <div className="flex justify-between">
        <dt className="text-tinta-700">Envío {pricing.shippingMode === 'por_producto' ? '(por producto)' : ''}</dt>
        <dd>{formatGTQ(t.shipping)}</dd>
      </div>
      <div className="mt-2 flex justify-between border-t border-beige-200 pt-3 font-serif text-[24px] text-tinta-900"><dt>Total</dt><dd>{formatGTQ(t.total)}</dd></div>
    </dl>
  );
}

export function CartView({ pricing }: { pricing: PricingConfig }) {
  const { items, ready, setQty, remove } = useCart();
  if (!ready) return <p className="text-tinta-700">Cargando carrito…</p>;
  if (!items.length) {
    return (
      <div className="rounded-3xl bg-rosa-50 p-10 text-center">
        <p className="font-serif text-[28px] text-tinta-900">Tu carrito está vacío</p>
        <p className="mt-2 text-tinta-700">Explora la tienda y agrega lo que te guste.</p>
        <Link href="/tienda" className="btn-primario mt-6">Ir a la tienda</Link>
      </div>
    );
  }
  const totals = orderTotals(items.map((i) => ({ providerPrice: i.providerPrice, fixedPrice: i.fixedPrice, quantity: i.quantity })), pricing);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <ul className="h-fit divide-y divide-beige-100 border-y border-beige-100">
        {items.map((item, idx) => (
          <li key={item.productId} className="flex gap-4 py-5">
            <Link href={`/tienda/${item.slug}`} className="shrink-0 overflow-hidden rounded-xl">
              <ProductImage src={item.image} alt={item.name} className="h-24 w-20 sm:h-28 sm:w-24" />
            </Link>
            <div className="flex flex-1 flex-col">
              <Link href={`/tienda/${item.slug}`} className="leading-snug hover:text-rosa-700">{item.name}</Link>
              <p className="mt-1 text-[15px] text-tinta-700">{formatGTQ(totals.lines[idx].unitPrice)} c/u</p>
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex items-center rounded-full border border-beige-200">
                  <button type="button" aria-label={`Quitar una unidad de ${item.name}`} className="grid h-9 w-9 place-items-center" onClick={() => setQty(item.productId, item.quantity - 1)}><Minus className="h-4 w-4" /></button>
                  <span className="w-8 text-center tabular-nums" aria-label="Cantidad">{item.quantity}</span>
                  <button type="button" aria-label={`Agregar una unidad de ${item.name}`} className="grid h-9 w-9 place-items-center" onClick={() => setQty(item.productId, item.quantity + 1)}><Plus className="h-4 w-4" /></button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-medium tabular-nums">{formatGTQ(totals.lines[idx].lineTotal)}</span>
                  <button type="button" aria-label={`Eliminar ${item.name}`} className="grid h-9 w-9 place-items-center rounded-full text-tinta-700 hover:bg-rosa-50 hover:text-rosa-700" onClick={() => remove(item.productId)}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="h-fit rounded-3xl bg-beige-50 p-6 sm:p-8">
        <h2 className="text-[26px]">Resumen</h2>
        <div className="mt-5"><CartSummary pricing={pricing} /></div>
        <Link href="/checkout" className="btn-primario mt-6 w-full">Continuar con el pago</Link>
        <p className="mt-3 text-center text-[14px] text-tinta-700">Pagas con tarjeta de forma segura a través de Recurrente.</p>
      </aside>
    </div>
  );
}
