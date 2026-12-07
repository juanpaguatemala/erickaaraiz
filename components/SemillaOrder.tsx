'use client';

import { useMemo, useState, useTransition } from 'react';
import { Landmark, Lock, MapPin, Minus, Plus, Store, Truck } from 'lucide-react';
import { startSemillaOrder } from '@/app/actions';
import { formatGTQ } from '@/lib/format';
import { DEPARTAMENTOS } from '@/lib/guatemala';
import { bankAccounts, transferEnabled, type PaymentSettings } from '@/lib/payments';
import Image from 'next/image';
import { meetsMinimum, semillaCatalog, semillaTotals, SIZE_LABEL, type SemillaKit, type SemillaLine, type SemillaProduct, type SemillaSize } from '@/lib/semilla';
import { enabledMethods, METHOD_LABEL, shippingCents, type DeliveryMethod, type ShippingSettings } from '@/lib/shipping';

const noDot = (t: string) => t.trim().replace(/\.+$/, '');
const key = (id: string, size: SemillaSize) => `${id}:${size}`;

function Stepper({ value, onChange, label, disabled }: { value: number; onChange: (n: number) => void; label: string; disabled?: boolean }) {
  return (
    <div className={`inline-flex items-center rounded-full border ${value > 0 ? 'border-[#2f6b1f] bg-[#eef6e4]' : 'border-[#d9cfb8] bg-white'}`}>
      <button type="button" onClick={() => onChange(Math.max(0, value - 1))} disabled={disabled || value === 0} aria-label={`Quitar una: ${label}`} className="grid h-9 w-9 place-items-center rounded-full text-[#2f6b1f] disabled:opacity-30">
        <Minus className="h-4 w-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={200}
        value={value || ''}
        placeholder="0"
        onChange={(e) => onChange(Math.min(200, Math.max(0, Math.floor(Number(e.target.value) || 0))))}
        aria-label={label}
        disabled={disabled}
        className="w-10 bg-transparent text-center font-medium tabular-nums text-[#2b2416] outline-none [appearance:textfield] placeholder:text-[#b9ad92] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button type="button" onClick={() => onChange(Math.min(200, value + 1))} disabled={disabled} aria-label={`Agregar una: ${label}`} className="grid h-9 w-9 place-items-center rounded-full text-[#2f6b1f]">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export function SemillaOrder({
  products,
  kits,
  kitsTitle,
  minOrder,
  cardSurcharge,
  shipping,
  payments,
  cardAvailable,
}: {
  products: SemillaProduct[];
  kits: SemillaKit[];
  kitsTitle: string;
  minOrder: number;
  cardSurcharge: number;
  shipping: ShippingSettings;
  payments: PaymentSettings;
  cardAvailable: boolean;
}) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const methods = enabledMethods(shipping);
  const [method, setMethod] = useState<DeliveryMethod>(methods.includes('recoger') ? 'recoger' : methods[0] ?? 'forza');
  const [department, setDepartment] = useState('Guatemala');
  const canTransfer = transferEnabled(payments);
  const [payment, setPayment] = useState<'transferencia' | 'tarjeta'>(canTransfer ? 'transferencia' : 'tarjeta');
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const lines: SemillaLine[] = useMemo(
    () =>
      Object.entries(qty)
        .filter(([, q]) => q > 0)
        .map(([k, q]) => {
          const [productId, size] = k.split(':');
          return { productId, size: size as SemillaSize, quantity: q };
        }),
    [qty],
  );
  const catalog = useMemo(() => semillaCatalog(products, kits), [products, kits]);
  const base = semillaTotals(catalog, lines, cardSurcharge);
  const shipC = shippingCents(method, department, base.subtotalCents, shipping) ?? 0;
  const t = semillaTotals(catalog, lines, cardSurcharge, shipC, payment === 'tarjeta');
  const totalCents = t.subtotalCents + shipC + t.surchargeCents;
  const minCents = Math.round(minOrder * 100);
  const hasKit = lines.some((l) => l.size === 'kit');
  const missing = meetsMinimum(lines, t.subtotalCents, minCents) ? 0 : Math.max(0, minCents - t.subtotalCents);
  const isPickup = method === 'recoger';

  const setLine = (id: string, size: SemillaSize, n: number) => setQty((q) => ({ ...q, [key(id, size)]: n }));

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!lines.length) return setMessage('Elige al menos un producto.');
    if (missing > 0) return setMessage(`El pedido mínimo es de ${formatGTQ(minOrder)} en productos. Te faltan ${formatGTQ(missing / 100)}.`);
    const fd = new FormData(e.currentTarget);
    const customer = Object.fromEntries(['customer_name', 'email', 'phone', 'address', 'department', 'municipality', 'notes'].map((k) => [k, String(fd.get(k) ?? '')]));
    setMessage(null);
    setErrors({});
    start(async () => {
      const res = await startSemillaOrder({ items: lines, delivery: method, payment, customer: customer as never });
      if (res.ok) {
        window.location.href = res.url;
        return;
      }
      setMessage(res.message);
      setErrors(res.errors ?? {});
    });
  };

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`s-${name}`} className="etiqueta">{label}</label>
      <input id={`s-${name}`} name={name} className="campo" aria-invalid={errors[name] ? true : undefined} {...props} />
      {errors[name] && <p className="mt-1 text-[14px] text-rosa-700">{errors[name]}</p>}
    </div>
  );

  const radio = (active: boolean) =>
    `flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${active ? 'border-[#2f6b1f] bg-white shadow-[0_6px_20px_-12px_rgba(47,107,31,.5)]' : 'border-[#e5dcc6] bg-white/70 hover:border-[#8fb36a]'}`;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
      <div className="grid gap-10">
        {kits.length > 0 && (
          <section aria-labelledby="sm-canastas">
            <h2 id="sm-canastas" className="font-serif text-[28px] text-[#7a1f1f]">{kitsTitle} 🎄</h2>
            <p className="mt-1 text-[15px] text-[#5b5140]">Listas para regalar. Una canasta no necesita pedido mínimo.</p>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2">
              {kits.map((k) => {
                const q = qty[key(k.id, 'kit')] ?? 0;
                return (
                  <li key={k.id} className={`flex flex-col overflow-hidden rounded-3xl border bg-white ${q > 0 ? 'border-[#b3261e]' : 'border-[#e5dcc6]'}`}>
                    <Image src={k.image} alt={k.name} width={600} height={600} className="aspect-square w-full object-cover" />
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-serif text-[22px] leading-tight text-[#2f4a17]">{k.name}</h3>
                      {k.detail && <p className="mt-1 text-[14px] text-[#5b5140]">{k.detail}</p>}
                      {k.includes.length > 0 && (
                        <p className="mt-3 text-[14px] leading-relaxed text-[#3d3424]"><span className="font-medium">Incluye:</span> {k.includes.join(', ')}.</p>
                      )}
                      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                        <span className="font-serif text-[26px] text-[#b3261e]">{formatGTQ(k.price)}</span>
                        <Stepper value={q} onChange={(n) => setLine(k.id, 'kit', n)} label={`${k.name}, canastas`} disabled={pending} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section aria-labelledby="sm-productos">
          <h2 id="sm-productos" className="font-serif text-[28px] text-[#2f4a17]">Elige tus snacks</h2>
          <p className="mt-1 text-[15px] text-[#5b5140]">Indica cuántas bolsas de 4 oz (113 g) o cuántas libras quieres de cada uno.</p>
          <div className="mt-5 overflow-hidden rounded-3xl border border-[#e5dcc6] bg-white">
            <div className="hidden grid-cols-[1fr_170px_170px] gap-4 border-b border-[#efe7d3] bg-[#fbf6ea] px-5 py-3 text-[13px] font-medium text-[#6b5d43] sm:grid">
              <span>Producto</span>
              <span className="text-center">Bolsa 4 oz</span>
              <span className="text-center">Libra</span>
            </div>
            <ul className="divide-y divide-[#efe7d3]">
              {products.map((p) => (
                <li key={p.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_170px_170px] sm:items-center sm:gap-4">
                  <span className="font-medium text-[#2b2416]">{p.name}</span>
                  {(['oz4', 'lb'] as const).map((size) => {
                    const price = size === 'oz4' ? p.price4oz : p.priceLb;
                    return (
                      <div key={size} className="flex items-center justify-between gap-3 sm:flex-col sm:gap-1.5">
                        <span className="text-[14px] text-[#5b5140]">
                          <span className="sm:hidden">{SIZE_LABEL[size]}: </span>
                          <strong className="font-semibold text-[#7a3e16]">{price ? formatGTQ(price) : '—'}</strong>
                        </span>
                        {price > 0 && (
                          <Stepper value={qty[key(p.id, size)] ?? 0} onChange={(n) => setLine(p.id, size, n)} label={`${p.name}, ${SIZE_LABEL[size]}`} disabled={pending} />
                        )}
                      </div>
                    );
                  })}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <fieldset className="grid gap-3" disabled={pending}>
          <legend className="mb-2 font-serif text-[26px] text-[#2f4a17]">¿Cómo quieres recibirlo?</legend>
          {methods.map((m) => {
            const c = shippingCents(m, department, base.subtotalCents, shipping);
            const Icon = m === 'recoger' ? Store : Truck;
            return (
              <label key={m} className={radio(method === m)}>
                <input type="radio" name="delivery" checked={method === m} onChange={() => setMethod(m)} className="mt-1 h-4 w-4 accent-[#2f6b1f]" />
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#2f6b1f]" strokeWidth={1.5} />
                <span className="flex-1">
                  <span className="flex justify-between gap-2 font-medium text-[#2b2416]">
                    <span>{METHOD_LABEL[m]}</span>
                    <span>{c === 0 ? 'Gratis' : c != null ? formatGTQ(c / 100) : ''}</span>
                  </span>
                  {m === 'recoger' && <span className="mt-0.5 block text-[14px] text-[#5b5140]">{noDot(shipping.pickupAddress)}. {noDot(shipping.pickupHours)}.</span>}
                </span>
              </label>
            );
          })}
        </fieldset>

        <fieldset className="grid gap-5" disabled={pending}>
          <legend className="mb-2 font-serif text-[26px] text-[#2f4a17]">Tus datos</legend>
          {field('customer_name', 'Nombre completo', { autoComplete: 'name' })}
          <div className="grid gap-5 sm:grid-cols-2">
            {field('email', 'Correo electrónico', { type: 'email', autoComplete: 'email' })}
            {field('phone', 'Teléfono', { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
          </div>
          {isPickup ? (
            <p className="flex items-start gap-3 rounded-2xl bg-[#eef6e4] p-4 text-[15px] text-[#2b2416]">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#2f6b1f]" />
              <span>Recoges en <strong>{noDot(shipping.pickupAddress)}</strong>. {noDot(shipping.pickupHours)}. Te escribiremos cuando tu pedido esté listo.</span>
            </p>
          ) : (
            <>
              {field('address', 'Dirección', { autoComplete: 'street-address', placeholder: 'Calle, número, zona, colonia o referencia' })}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="s-department" className="etiqueta">Departamento</label>
                  <select id="s-department" name="department" className="campo" value={department} onChange={(e) => setDepartment(e.target.value)}>
                    {DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
                {field('municipality', 'Municipio', { autoComplete: 'address-level2' })}
              </div>
            </>
          )}
          <div>
            <label htmlFor="s-notes" className="etiqueta">Comentarios <span className="font-normal opacity-60">(opcional)</span></label>
            <textarea id="s-notes" name="notes" rows={3} maxLength={500} className="campo" />
          </div>
        </fieldset>
      </div>

      <aside className="h-fit rounded-3xl border border-[#e5dcc6] bg-white p-6 sm:p-8 lg:sticky lg:top-24">
        <h2 className="font-serif text-[26px] text-[#2f4a17]">Tu pedido</h2>
        {t.lines.length === 0 ? (
          <p className="mt-3 text-[15px] text-[#5b5140]">Aún no eliges productos.</p>
        ) : (
          <ul className="mt-4 grid gap-1.5 text-[15px] text-[#3d3424]">
            {t.lines.map((l) => (
              <li key={key(l.product.id, l.size)} className="flex justify-between gap-3">
                <span>{l.quantity} × {l.product.name} {l.size !== 'kit' && <span className="text-[#7d7058]">({l.size === 'oz4' ? '4 oz' : l.quantity === 1 ? 'libra' : 'libras'})</span>}</span>
                <span className="tabular-nums">{formatGTQ(l.lineCents / 100)}</span>
              </li>
            ))}
          </ul>
        )}
        <dl className="mt-5 grid gap-2 border-t border-[#efe7d3] pt-5 text-[16px]">
          <div className="flex justify-between"><dt className="text-[#5b5140]">Productos</dt><dd className="tabular-nums">{formatGTQ(t.subtotalCents / 100)}</dd></div>
          <div className="flex justify-between"><dt className="text-[#5b5140]">{METHOD_LABEL[method]}</dt><dd className="tabular-nums">{shipC === 0 ? 'Gratis' : formatGTQ(shipC / 100)}</dd></div>
          {t.surchargeCents > 0 && (
            <div className="flex justify-between"><dt className="text-[#5b5140]">Cargo por tarjeta ({cardSurcharge} %)</dt><dd className="tabular-nums">{formatGTQ(t.surchargeCents / 100)}</dd></div>
          )}
          <div className="mt-2 flex justify-between border-t border-[#efe7d3] pt-3 font-serif text-[24px] text-[#2f4a17]"><dt>Total</dt><dd className="tabular-nums">{formatGTQ(totalCents / 100)}</dd></div>
        </dl>

        {minCents > 0 && (
          <div className="mt-4">
            <div className="h-2 overflow-hidden rounded-full bg-[#efe7d3]" aria-hidden="true">
              <div className="h-full rounded-full bg-[#6aa52a] transition-[width]" style={{ width: `${missing === 0 ? 100 : Math.min(100, (t.subtotalCents / minCents) * 100)}%` }} />
            </div>
            <p className="mt-2 text-[14px] text-[#5b5140]">
              {missing > 0 ? <>Pedido mínimo {formatGTQ(minOrder)} (o una canasta). Te faltan <strong>{formatGTQ(missing / 100)}</strong>.</> : hasKit ? 'Tu pedido incluye una canasta: no necesita mínimo.' : 'Tu pedido ya cumple el mínimo.'}
            </p>
          </div>
        )}

        <fieldset className="mt-6 grid gap-2" disabled={pending}>
          <legend className="mb-2 font-medium text-[#2b2416]">Forma de pago</legend>
          {canTransfer && (
            <label className={radio(payment === 'transferencia')}>
              <input type="radio" name="payment" checked={payment === 'transferencia'} onChange={() => setPayment('transferencia')} className="mt-1 h-4 w-4 accent-[#2f6b1f]" />
              <Landmark className="mt-0.5 h-5 w-5 shrink-0 text-[#2f6b1f]" strokeWidth={1.5} />
              <span className="flex-1 text-[15px]">
                <span className="block font-medium text-[#2b2416]">Transferencia o depósito</span>
                <span className="text-[#5b5140]">Precio normal, sin recargo.</span>
              </span>
            </label>
          )}
          {cardAvailable && (
            <label className={radio(payment === 'tarjeta')}>
              <input type="radio" name="payment" checked={payment === 'tarjeta'} onChange={() => setPayment('tarjeta')} className="mt-1 h-4 w-4 accent-[#2f6b1f]" />
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#2f6b1f]" strokeWidth={1.5} />
              <span className="flex-1 text-[15px]">
                <span className="block font-medium text-[#2b2416]">Tarjeta de crédito o débito</span>
                <span className="text-[#5b5140]">{cardSurcharge > 0 ? `Se agrega ${cardSurcharge} % por el cobro con tarjeta.` : 'Página segura de Recurrente.'}</span>
              </span>
            </label>
          )}
        </fieldset>

        {payment === 'transferencia' && (
          <ul className="mt-3 grid gap-2">
            {bankAccounts(payments).map((a) => (
              <li key={a.number} className="rounded-xl bg-[#fbf6ea] p-3 text-[14px] leading-snug">
                <span className="block font-medium text-[#2b2416]">{a.bank}</span>
                <span className="block">Cuenta {a.type.toLowerCase()}: <strong className="tabular-nums">{a.number}</strong></span>
                <span className="block text-[#5b5140]">{a.holder}</span>
              </li>
            ))}
          </ul>
        )}

        {message && <p role="alert" className="mt-5 rounded-xl bg-rosa-50 px-4 py-3 text-[15px] text-rosa-700">{message}</p>}
        <button
          type="submit"
          disabled={pending || t.lines.length === 0 || missing > 0}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2f6b1f] px-6 py-3.5 font-medium text-white transition-colors hover:bg-[#25561a] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? 'Procesando…' : payment === 'tarjeta' ? 'Pagar con tarjeta' : 'Confirmar pedido por transferencia'}
        </button>
        <p className="mt-3 text-center text-[13px] text-[#5b5140]">
          {payment === 'tarjeta' ? 'Se abrirá la página segura de Recurrente.' : 'Al confirmar verás tu número de pedido para enviar el comprobante por WhatsApp.'}
        </p>
      </aside>
    </form>
  );
}
