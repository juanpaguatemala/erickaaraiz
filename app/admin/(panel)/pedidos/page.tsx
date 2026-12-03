import Link from 'next/link';
import { setOrderStatus } from '@/app/admin/actions';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { PageTitle, StatusPill } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { formatDate, formatGTQ } from '@/lib/format';
import { METHOD_LABEL } from '@/lib/shipping';

const STATUSES = ['pendiente', 'pagado', 'enviado', 'entregado', 'fallido', 'cancelado'];

interface OrderRow {
  id: string; order_number: number; customer_name: string; email: string; phone: string; address: string;
  department: string | null; municipality: string | null; notes: string | null; delivery_method: 'recoger' | 'forza' | 'cargo' | null; subtotal: number; shipping: number; total: number; discount: number | null; surcharge: number | null; store: 'ericka' | 'semilla' | null; payment_method: 'tarjeta' | 'transferencia' | null;
  status: string; created_at: string; paid_at: string | null;
  order_items: { product_name: string; quantity: number; unit_price: number; provider_price: number; provider_url: string | null }[];
}

export default async function AdminOrders({ searchParams }: PageProps<'/admin/pedidos'>) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const estado = typeof sp.estado === 'string' && STATUSES.includes(sp.estado) ? sp.estado : null;
  let q = db.from('orders').select('*, order_items(product_name, quantity, unit_price, provider_price, provider_url)').order('created_at', { ascending: false }).limit(100);
  if (estado) q = q.eq('status', estado);
  const { data } = await q;
  const orders = (data ?? []) as OrderRow[];

  return (
    <>
      <PageTitle title="Pedidos" />
      <nav aria-label="Filtrar pedidos" className="mb-6 flex flex-wrap gap-2 text-[14px]">
        <Link href="/admin/pedidos" className={`rounded-full border px-3 py-1.5 ${!estado ? 'border-rosa-600 bg-rosa-600 text-white' : 'border-beige-200 bg-white'}`}>Todos</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin/pedidos?estado=${s}`} className={`rounded-full border px-3 py-1.5 capitalize ${estado === s ? 'border-rosa-600 bg-rosa-600 text-white' : 'border-beige-200 bg-white'}`}>{s}</Link>
        ))}
      </nav>
      {orders.length === 0 ? (
        <p className="text-tinta-700">No hay pedidos {estado ? `con estado «${estado}»` : 'todavía'}.</p>
      ) : (
        <ul className="grid gap-4">
          {orders.map((o) => {
            const providerTotal = o.order_items.reduce((n, i) => n + Number(i.provider_price) * i.quantity, 0);
            return (
              <li key={o.id}>
                <details className="rounded-2xl border border-beige-100 bg-white p-5">
                  <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="font-medium">n.º {o.order_number}</span>
                    <StatusPill status={o.status} />
                    <span className="text-tinta-700">{o.customer_name}</span>
                    <span className="rounded-full bg-rosa-100 px-2.5 py-0.5 text-[12px] text-ciruela-700">{o.delivery_method === 'recoger' ? 'Recoge' : o.delivery_method === 'cargo' ? 'Cargo Expreso' : 'Forza'}</span>
                    {o.store === 'semilla' && (
                      <span className="rounded-full bg-[#eef6e4] px-2.5 py-0.5 text-[12px] text-[#2f4a17]">Semilla Mía</span>
                    )}
                    {o.payment_method === 'transferencia' && (
                      <span className="rounded-full bg-champagne-100 px-2.5 py-0.5 text-[12px] text-tinta-800">Transferencia</span>
                    )}
                    <span className="ml-auto tabular-nums">{formatGTQ(Number(o.total))}</span>
                    <span className="w-full text-[13px] text-tinta-700/70 sm:w-auto">{formatDate(o.created_at)}</span>
                  </summary>
                  <div className="mt-5 grid gap-6 border-t border-beige-100 pt-5 md:grid-cols-2">
                    <div className="text-[15px]">
                      <h3 className="mb-2 font-sans font-semibold">{METHOD_LABEL[o.delivery_method ?? 'forza']}</h3>
                      <p>{o.customer_name}</p>
                      <p><a className="text-rosa-700" href={`tel:${o.phone}`}>{o.phone}</a>, <a className="text-rosa-700" href={`mailto:${o.email}`}>{o.email}</a></p>
                      {o.delivery_method === 'recoger' ? (
                        <p className="mt-1 rounded-lg bg-champagne-100 px-3 py-1.5 text-[14px]">La clienta recoge en tienda. Avísale cuando esté listo.</p>
                      ) : (
                        <p className="mt-1">{o.address}, {o.municipality}, {o.department}</p>
                      )}
                      {o.notes && <p className="mt-1 text-tinta-700">Nota: {o.notes}</p>}
                      <form action={setOrderStatus.bind(null, o.id)} className="mt-4 flex items-center gap-2">
                        <select name="status" defaultValue={o.status} className="campo w-auto py-2 text-[14px]" aria-label="Estado del pedido">
                          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <SubmitButton className="btn-suave py-2 text-[14px]">Cambiar estado</SubmitButton>
                      </form>
                    </div>
                    <div className="text-[15px]">
                      <h3 className="mb-2 font-sans font-semibold">Productos</h3>
                      <ul className="space-y-2">
                        {o.order_items.map((i, idx) => (
                          <li key={idx} className="flex justify-between gap-3">
                            <span>
                              {i.quantity} × {i.product_name}
                              {i.provider_url && <> <a href={i.provider_url} target="_blank" rel="noreferrer" className="text-[13px] text-rosa-700 underline">pedir a CompraYa</a></>}
                            </span>
                            <span className="tabular-nums">{formatGTQ(Number(i.unit_price) * i.quantity)}</span>
                          </li>
                        ))}
                      </ul>
                      <dl className="mt-3 space-y-1 border-t border-beige-100 pt-3 text-tinta-700">
                        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatGTQ(Number(o.subtotal))}</dd></div>
                        <div className="flex justify-between"><dt>Envío</dt><dd>{formatGTQ(Number(o.shipping))}</dd></div>
                        {Number(o.surcharge) > 0 && (
                          <div className="flex justify-between"><dt>Cargo por tarjeta</dt><dd>{formatGTQ(Number(o.surcharge))}</dd></div>
                        )}
                        {Number(o.discount) > 0 && (
                          <div className="flex justify-between"><dt>Descuento por transferencia</dt><dd>− {formatGTQ(Number(o.discount))}</dd></div>
                        )}
                        <div className="flex justify-between font-medium text-tinta-900"><dt>Total cobrado</dt><dd>{formatGTQ(Number(o.total))}</dd></div>
                        {o.store !== 'semilla' && (
                          <div className="flex justify-between text-[14px]"><dt>Costo del proveedor (sin su envío)</dt><dd>{formatGTQ(providerTotal)}</dd></div>
                        )}
                      </dl>
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
