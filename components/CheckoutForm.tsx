'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Lock, MapPin, Store, Truck } from 'lucide-react';
import { startCheckout } from '@/app/actions';
import { useCart } from '@/lib/cart';
import { formatGTQ } from '@/lib/format';
import { DEPARTAMENTOS } from '@/lib/guatemala';
import { orderTotals, type PricingConfig } from '@/lib/pricing';
import { enabledMethods, METHOD_LABEL, missingForFree, shippingCents, type DeliveryMethod, type ShippingSettings } from '@/lib/shipping';

export function CheckoutForm({ pricing, shipping }: { pricing: PricingConfig; shipping: ShippingSettings }) {
  const { items, ready, remove } = useCart();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const methods = enabledMethods(shipping);
  const [method, setMethod] = useState<DeliveryMethod>(methods.includes('forza') ? 'forza' : methods[0] ?? 'forza');
  const [department, setDepartment] = useState('Guatemala');

  if (!ready) return <p className="text-tinta-700">Cargando…</p>;
  if (!items.length) {
    return (
      <div className="rounded-3xl bg-rosa-50 p-10 text-center">
        <p className="font-serif text-[26px]">No hay productos en tu carrito</p>
        <Link href="/tienda" className="btn-primario mt-6">Ir a la tienda</Link>
      </div>
    );
  }

  const priced = items.map((i) => ({ providerPrice: i.providerPrice, fixedPrice: i.fixedPrice, quantity: i.quantity }));
  const subtotal = orderTotals(priced, pricing, 0).subtotal;
  const subtotalCents = Math.round(subtotal * 100);
  const costOf = (m: DeliveryMethod) => shippingCents(m, department, subtotalCents, shipping);
  const shipC = costOf(method) ?? 0;
  const total = subtotal + shipC / 100;
  const isPickup = method === 'recoger';
  const missing = missingForFree(subtotal, shipping);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const customer = Object.fromEntries(['customer_name', 'email', 'phone', 'address', 'department', 'municipality', 'notes'].map((k) => [k, String(fd.get(k) ?? '')]));
    setMessage(null);
    setErrors({});
    start(async () => {
      const res = await startCheckout({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        delivery: method,
        customer: customer as never,
      });
      if (res.ok) {
        window.location.href = res.url;
        return;
      }
      setMessage(res.message);
      setErrors(res.errors ?? {});
      res.removed?.forEach((id) => remove(id));
    });
  };

  const f = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={name} className="etiqueta">{label}</label>
      <input id={name} name={name} className="campo" aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${name}-e` : undefined} {...props} />
      {errors[name] && <p id={`${name}-e`} className="mt-1 text-[14px] text-rosa-700">{errors[name]}</p>}
    </div>
  );

  const icon = { recoger: Store, forza: Truck, cargo: Truck } as const;

  return (
    <form onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[1.4fr_1fr]" noValidate>
      <div className="grid gap-8">
        <fieldset className="grid gap-3" disabled={pending}>
          <legend className="mb-2 font-serif text-[26px] text-ciruela-800">¿Cómo quieres recibirlo?</legend>
          {methods.map((m) => {
            const Icon = icon[m];
            const c = costOf(m);
            const selected = method === m;
            return (
              <label
                key={m}
                className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition-colors ${selected ? 'border-ciruela-600 bg-white shadow-tarjeta' : 'border-rosa-200 bg-white/70 hover:border-rosa-400'}`}
              >
                <input type="radio" name="delivery" value={m} checked={selected} onChange={() => setMethod(m)} className="mt-1 h-4 w-4 accent-ciruela-700" />
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rosa-100 text-ciruela-600"><Icon className="h-5 w-5" strokeWidth={1.5} /></span>
                <span className="flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium text-ciruela-800">{METHOD_LABEL[m]}</span>
                    <span className="font-medium text-ciruela-700">{c === 0 ? 'Gratis' : c !== null ? formatGTQ(c / 100) : ''}</span>
                  </span>
                  <span className="mt-0.5 block text-[14px] text-tinta-700">
                    {m === 'recoger'
                      ? `${shipping.pickupAddress}. ${shipping.pickupHours}.`
                      : c === 0
                        ? 'Envío gratis en tu pedido.'
                        : department === 'Guatemala'
                          ? 'Tarifa para el departamento de Guatemala.'
                          : `Tarifa para ${department}.`}
                  </span>
                </span>
              </label>
            );
          })}
          {missing > 0 && !isPickup && (
            <p className="rounded-xl bg-champagne-100 px-4 py-2.5 text-[14px] text-tinta-800">
              Te faltan <strong>{formatGTQ(missing)}</strong> para tener envío gratis.
            </p>
          )}
        </fieldset>

        <fieldset className="grid gap-5" disabled={pending}>
          <legend className="mb-2 font-serif text-[26px] text-ciruela-800">{isPickup ? 'Tus datos' : 'Datos de entrega'}</legend>
          {f('customer_name', 'Nombre completo', { autoComplete: 'name', required: true })}
          <div className="grid gap-5 sm:grid-cols-2">
            {f('email', 'Correo electrónico', { type: 'email', autoComplete: 'email', required: true })}
            {f('phone', 'Teléfono', { type: 'tel', autoComplete: 'tel', required: true, inputMode: 'tel' })}
          </div>
          {isPickup ? (
            <p className="flex items-start gap-3 rounded-2xl bg-rosa-50 p-4 text-[15px] text-tinta-800">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-ciruela-600" />
              <span>
                Recoges en <strong>{shipping.pickupAddress}</strong>.<br />
                {shipping.pickupHours}. Te escribiremos cuando tu pedido esté listo.
              </span>
            </p>
          ) : (
            <>
              {f('address', 'Dirección', { autoComplete: 'street-address', required: true, placeholder: 'Calle, número, zona, colonia o referencia' })}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="department" className="etiqueta">Departamento</label>
                  <select id="department" name="department" className="campo" value={department} onChange={(e) => setDepartment(e.target.value)} required>
                    {DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
                {f('municipality', 'Municipio', { required: true, autoComplete: 'address-level2' })}
              </div>
            </>
          )}
          <div>
            <label htmlFor="notes" className="etiqueta">{isPickup ? 'Comentarios' : 'Indicaciones para la entrega'} <span className="font-normal text-tinta-700/60">(opcional)</span></label>
            <textarea id="notes" name="notes" rows={3} className="campo" maxLength={500} />
          </div>
        </fieldset>
      </div>

      <aside className="h-fit rounded-3xl bg-white p-6 shadow-tarjeta sm:p-8">
        <h2 className="text-[26px]">Tu pedido</h2>
        <ul className="mt-4 space-y-1 text-[15px] text-tinta-700">
          {items.map((i) => <li key={i.productId} className="flex justify-between gap-3"><span className="line-clamp-1">{i.name}</span><span>× {i.quantity}</span></li>)}
        </ul>
        <dl className="mt-5 grid gap-2 border-t border-rosa-100 pt-5 text-[16px]">
          <div className="flex justify-between"><dt className="text-tinta-700">Subtotal</dt><dd>{formatGTQ(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-tinta-700">{METHOD_LABEL[method]}</dt><dd>{shipC === 0 ? 'Gratis' : formatGTQ(shipC / 100)}</dd></div>
          <div className="mt-2 flex justify-between border-t border-rosa-100 pt-3 font-serif text-[24px] text-ciruela-800"><dt>Total</dt><dd>{formatGTQ(total)}</dd></div>
        </dl>
        {message && <p role="alert" className="mt-5 rounded-xl bg-rosa-50 px-4 py-3 text-[15px] text-rosa-700">{message}</p>}
        <button type="submit" className="btn-primario mt-6 w-full" disabled={pending}>
          <Lock className="h-4 w-4" /> {pending ? 'Abriendo el pago…' : 'Pagar con tarjeta'}
        </button>
        <p className="mt-3 text-center text-[14px] text-tinta-700">Se abrirá la página segura de Recurrente. El total se confirma con los precios vigentes.</p>
      </aside>
    </form>
  );
}
