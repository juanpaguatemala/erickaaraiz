'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Lock } from 'lucide-react';
import { startCheckout } from '@/app/actions';
import { useCart } from '@/lib/cart';
import { DEPARTAMENTOS } from '@/lib/guatemala';
import type { PricingConfig } from '@/lib/pricing';
import { CartSummary } from './CartView';

export function CheckoutForm({ pricing }: { pricing: PricingConfig }) {
  const { items, ready, remove } = useCart();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!ready) return <p className="text-tinta-700">Cargando…</p>;
  if (!items.length) {
    return (
      <div className="rounded-3xl bg-rosa-50 p-10 text-center">
        <p className="font-serif text-[26px]">No hay productos en tu carrito</p>
        <Link href="/tienda" className="btn-primario mt-6">Ir a la tienda</Link>
      </div>
    );
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const customer = Object.fromEntries(['customer_name', 'email', 'phone', 'address', 'department', 'municipality', 'notes'].map((k) => [k, String(fd.get(k) ?? '')]));
    setMessage(null);
    setErrors({});
    start(async () => {
      const res = await startCheckout({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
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

  const f = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, optional = false) => (
    <div>
      <label htmlFor={name} className="etiqueta">{label}{optional && <span className="font-normal text-tinta-700/60"> (opcional)</span>}</label>
      <input id={name} name={name} className="campo" aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${name}-e` : undefined} {...props} />
      {errors[name] && <p id={`${name}-e`} className="mt-1 text-[14px] text-rosa-700">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[1.4fr_1fr]" noValidate>
      <fieldset className="grid gap-5" disabled={pending}>
        <legend className="mb-2 font-serif text-[26px] text-tinta-900">Datos de entrega</legend>
        {f('customer_name', 'Nombre completo', { autoComplete: 'name', required: true })}
        <div className="grid gap-5 sm:grid-cols-2">
          {f('email', 'Correo electrónico', { type: 'email', autoComplete: 'email', required: true })}
          {f('phone', 'Teléfono', { type: 'tel', autoComplete: 'tel', required: true, inputMode: 'tel' })}
        </div>
        {f('address', 'Dirección', { autoComplete: 'street-address', required: true, placeholder: 'Calle, número, zona, colonia o referencia' })}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="department" className="etiqueta">Departamento</label>
            <select id="department" name="department" className="campo" defaultValue="Guatemala" required>
              {DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          {f('municipality', 'Municipio', { required: true, autoComplete: 'address-level2' })}
        </div>
        <div>
          <label htmlFor="notes" className="etiqueta">Indicaciones para la entrega <span className="font-normal text-tinta-700/60">(opcional)</span></label>
          <textarea id="notes" name="notes" rows={3} className="campo" maxLength={500} />
        </div>
      </fieldset>

      <aside className="h-fit rounded-3xl bg-beige-50 p-6 sm:p-8">
        <h2 className="text-[26px]">Tu pedido</h2>
        <ul className="mt-4 space-y-1 text-[15px] text-tinta-700">
          {items.map((i) => <li key={i.productId} className="flex justify-between gap-3"><span className="line-clamp-1">{i.name}</span><span>× {i.quantity}</span></li>)}
        </ul>
        <div className="mt-5 border-t border-beige-200 pt-5"><CartSummary pricing={pricing} /></div>
        {message && <p role="alert" className="mt-5 rounded-xl bg-rosa-50 px-4 py-3 text-[15px] text-rosa-700">{message}</p>}
        <button type="submit" className="btn-primario mt-6 w-full" disabled={pending}>
          <Lock className="h-4 w-4" /> {pending ? 'Abriendo el pago…' : 'Pagar con tarjeta'}
        </button>
        <p className="mt-3 text-center text-[14px] text-tinta-700">Se abrirá la página segura de Recurrente. El total se confirma con los precios vigentes.</p>
      </aside>
    </form>
  );
}
