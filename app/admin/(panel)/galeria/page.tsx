import { ArrowDown, ArrowUp } from 'lucide-react';
import { deletePhoto, moveItem, updatePhoto } from '@/app/admin/actions';
import { GalleryUploader } from '@/components/admin/GalleryUploader';
import { ConfirmButton, SubmitButton } from '@/components/admin/SubmitButton';
import { Card, Checkbox, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import type { Category, GalleryPhoto } from '@/lib/types';

export default async function AdminGallery() {
  const { db } = await requireAdmin();
  const [{ data: cats }, { data: photos }] = await Promise.all([
    db.from('gallery_categories').select('*').order('sort_order'),
    db.from('gallery_photos').select('*').order('sort_order').order('created_at', { ascending: false }),
  ]);
  const categories = (cats ?? []) as Category[];
  const list = (photos ?? []) as GalleryPhoto[];

  return (
    <>
      <PageTitle title="Galería" />
      <Card className="mb-6"><GalleryUploader categories={categories} /></Card>
      <p className="mb-4 text-[15px] text-tinta-700">Las fotos marcadas como destacadas aparecen en la página de inicio (hasta 6).</p>
      {list.length === 0 ? (
        <p className="text-tinta-700">Aún no hay fotografías. Sube las primeras con el botón de arriba.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p, i) => (
            <li key={p.id} className="overflow-hidden rounded-2xl border border-beige-100 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={p.alt ?? ''} className="aspect-[4/3] w-full object-cover" />
              <div className="p-4">
                <form action={updatePhoto.bind(null, p.id)} className="grid gap-3">
                  <select name="category_id" defaultValue={p.category_id ?? ''} className="campo py-2 text-[15px]" aria-label="Categoría">
                    <option value="">Sin categoría</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <input name="caption" defaultValue={p.caption ?? ''} placeholder="Pie de foto (opcional)" className="campo py-2 text-[15px]" aria-label="Pie de foto" />
                  <input name="alt" defaultValue={p.alt ?? ''} placeholder="Descripción para accesibilidad" className="campo py-2 text-[15px]" aria-label="Descripción para accesibilidad" />
                  <Checkbox name="featured" label="Destacada en inicio" defaultChecked={p.featured} />
                  <SubmitButton className="btn-suave py-2 text-[14px]" />
                </form>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex gap-1">
                    <form action={moveItem.bind(null, 'gallery_photos', p.id, -1)}><button aria-label="Mover antes" disabled={i === 0} className="grid h-9 w-9 place-items-center rounded-full hover:bg-beige-50 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button></form>
                    <form action={moveItem.bind(null, 'gallery_photos', p.id, 1)}><button aria-label="Mover después" disabled={i === list.length - 1} className="grid h-9 w-9 place-items-center rounded-full hover:bg-beige-50 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button></form>
                  </div>
                  <form action={deletePhoto.bind(null, p.id)}><ConfirmButton message="¿Eliminar esta fotografía? No se puede deshacer.">Eliminar</ConfirmButton></form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
