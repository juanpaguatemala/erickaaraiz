'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Landmark, Lock, MapPin, Store, Truck } from 'lucide-react';
import { startCheckout } from '@/app/actions';
import { useCart } from '@/lib/cart';
import { formatGTQ } from '@/lib/format';
import { DEPARTAMENTOS } from '@/lib/guatemala';
import { orderTotals, type PricingConfig } from '@/lib/pricing';
import { enabledMethods, METHOD_LABEL, missingForFree, shippingCents, type DeliveryMethod, type ShippingSettings } from '@/lib/shipping';
import { bankAccounts, transferDiscountCents, transferEnabled, type PaymentSettings } from '@/lib/payments';

const noDot = (t: string) => t.trim().replace(/\.+$/, '');

export function CheckoutForm({ pricing, shipping, payments }: { pricing: PricingConfig; shipping: ShippingSettings; payments: PaymentSettings }) {
  const { items, ready, remove } = useCart();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const methods = enabledMethods(shipping);
  const [method, setMethod] = useState<DeliveryMethod>(methods.includes('forza') ? 'forza' : methods[0] ?? 'forza');
  const [department, setDepartment] = useState('Guatemala');
  const [payment, setPayment] = useState<'tarjeta' | 'transferencia'>('tarjeta');
  const canTransfer = transferEnabled(payments);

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
  const discountC = payment === 'transferencia' ? transferDiscountCents(subtotalCents, payments.transferDiscount) : 0;
  const total = (subtotalCents + shipC - discountC) / 100;
  const transferTotal = (subtotalCents + shipC - transferDiscountCents(subtotalCents, payments.transferDiscount)) / 100;
  const isPickup = method === 'recoger';
  const missing = missingForFree(subtotal, shipping);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const pay = submitter?.value === 'transferencia' ? 'transferencia' : 'tarjeta';
    const fd = new FormData(e.currentTarget);
    const customer = Object.fromEntries(['customer_name', 'email', 'phone', 'address', 'department', 'municipality', 'notes'].map((k) => [k, String(fd.get(k) ?? '')]));
    setMessage(null);
    setErrors({});
    start(async () => {
      const res = await startCheckout({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        delivery: method,
        payment: pay,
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
                      ? `${noDot(shipping.pickupAddress)}. ${noDot(shipping.pickupHours)}.`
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
                {noDot(shipping.pickupHours)}. Te escribiremos cuando tu pedido esté listo.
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
          {discountC > 0 && (
            <div className="flex justify-between text-ciruela-700"><dt>Descuento por transferencia ({payments.transferDiscount} %)</dt><dd>− {formatGTQ(discountC / 100)}</dd></div>
          )}
          <div className="mt-2 flex justify-between border-t border-rosa-100 pt-3 font-serif text-[24px] text-ciruela-800"><dt>Total</dt><dd>{formatGTQ(total)}</dd></div>
        </dl>
        {message && <p role="alert" className="mt-5 rounded-xl bg-rosa-50 px-4 py-3 text-[15px] text-rosa-700">{message}</p>}

        {payment === 'tarjeta' ? (
          <>
            <button type="submit" name="pay" value="tarjeta" className="btn-primario mt-6 w-full" disabled={pending}>
              <Lock className="h-4 w-4" /> {pending ? 'Abriendo el pago…' : 'Pagar con tarjeta'}
            </button>
            <p className="mt-2 text-center text-[13px] text-tinta-700">Se abrirá la página segura de Recurrente.</p>
            {canTransfer && (
              <button
                type="button"
                onClick={() => setPayment('transferencia')}
                disabled={pending}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-ciruela-600 px-5 py-3 font-medium text-ciruela-700 transition-colors hover:bg-rosa-50"
              >
                <Landmark className="h-4 w-4" /> Pagar con transferencia
                {payments.transferDiscount > 0 && <span className="rounded-full bg-champagne-100 px-2 py-0.5 text-[13px]">−{payments.transferDiscount} %</span>}
              </button>
            )}
            {canTransfer && payments.transferDiscount > 0 && (
              <p className="mt-2 text-center text-[13px] text-tinta-700">Con transferencia pagas {formatGTQ(transferTotal)}.</p>
            )}
          </>
        ) : (
          <div className="mt-6 rounded-2xl border border-ciruela-600/40 bg-rosa-50/60 p-4">
            <p className="font-medium text-ciruela-800">Pago por transferencia o depósito</p>
            <p className="mt-1 text-[14px] text-tinta-700">
              Transfiere <strong>{formatGTQ(total)}</strong> a cualquiera de estas cuentas. Al confirmar te mostramos tu número de pedido para enviar el comprobante.
            </p>
            <ul className="mt-3 grid gap-2">
              {bankAccounts(payments).map((acc) => (
                <li key={acc.number} className="rounded-xl bg-white p-3 text-[14px] leading-snug">
                  <span className="block font-medium text-ciruela-800">{acc.bank}</span>
                  <span className="block">Cuenta {acc.type.toLowerCase()}: <strong className="tabular-nums">{acc.number}</strong></span>
                  <span className="block text-tinta-700">{acc.holder}</span>
                </li>
              ))}
            </ul>
            <button type="submit" name="pay" value="transferencia" className="btn-primario mt-4 w-full" disabled={pending}>
              {pending ? 'Creando tu pedido…' : 'Confirmar pedido por transferencia'}
            </button>
            <button type="button" onClick={() => setPayment('tarjeta')} disabled={pending} className="mt-2 w-full text-center text-[14px] text-rosa-700 underline underline-offset-4">
              Prefiero pagar con tarjeta
            </button>
          </div>
        )}
        <p className="mt-4 text-center text-[13px] text-tinta-700">
          Al comprar aceptas nuestras <a href="/politicas/garantia" target="_blank" className="underline underline-offset-2">políticas de garantía</a> y <a href="/politicas/envios" target="_blank" className="underline underline-offset-2">de entrega</a>.
        </p>
      </aside>
    </form>
  );
}
