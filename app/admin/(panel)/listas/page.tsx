import Link from 'next/link';
import { Card, PageTitle } from '@/components/admin/ui';
import { formatDate } from '@/lib/format';
import { requireAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminWishlistsPage() {
  const { db } = await requireAdmin();
  const [{ data: lists, count }, { data: gifts }] = await Promise.all([
    db.from('wishlists').select('id, name, product_ids, created_at', { count: 'exact' }).order('created_at', { ascending: false }).limit(500),
    db.from('wishlist_gifts').select('wishlist_id, product_id').limit(5000),
  ]);
  const rows = lists ?? [];
  const tally = new Map<string, number>();
  for (const l of rows) for (const id of l.product_ids as string[]) tally.set(id, (tally.get(id) ?? 0) + 1);
  const topIds = [...tally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15);
  const { data: names } = topIds.length
    ? await db.from('products').select('id, name, slug').in('id', topIds.map(([id]) => id))
    : { data: [] as { id: string; name: string; slug: string }[] };
  const nameOf = new Map((names ?? []).map((n) => [n.id, n]));
  const giftedBy = new Map<string, number>();
  for (const g of gifts ?? []) giftedBy.set(g.wishlist_id, (giftedBy.get(g.wishlist_id) ?? 0) + 1);

  return (
    <>
      <PageTitle title="Listas de deseos">
        <p className="text-[15px] text-tinta-700">{count ?? rows.length} listas creadas por clientas. Te ayudan a saber qué productos tener disponibles.</p>
      </PageTitle>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Productos más deseados">
          {topIds.length === 0 ? (
            <p className="text-tinta-700">Aún no hay listas.</p>
          ) : (
            <ol className="grid gap-2 text-[15px]">
              {topIds.map(([id, n], i) => (
                <li key={id} className="flex justify-between gap-3">
                  <span>{i + 1}. {nameOf.get(id) ? <Link href={`/tienda/${nameOf.get(id)!.slug}`} target="_blank" className="hover:text-rosa-700">{nameOf.get(id)!.name}</Link> : 'Producto eliminado'}</span>
                  <span className="tabular-nums text-tinta-700">{n} {n === 1 ? 'lista' : 'listas'}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
        <Card title="Listas recientes">
          {rows.length === 0 ? (
            <p className="text-tinta-700">Aún no hay listas.</p>
          ) : (
            <ul className="divide-y divide-beige-100 text-[15px]">
              {rows.slice(0, 40).map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 py-2">
                  <Link href={`/lista/${l.id}`} target="_blank" className="hover:text-rosa-700">{l.name}</Link>
                  <span className="shrink-0 text-[13px] text-tinta-700">
                    {(l.product_ids as string[]).length} prod. · {giftedBy.get(l.id) ?? 0} regalados · {formatDate(l.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
