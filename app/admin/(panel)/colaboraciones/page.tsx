import { ArrowDown, ArrowUp } from 'lucide-react';
import { deletePortfolio, deleteService, moveItem, savePortfolio, saveService } from '@/app/admin/actions';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { ConfirmButton, SubmitButton } from '@/components/admin/SubmitButton';
import { Card, Checkbox, PageTitle, TextArea, TextField } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import type { CollabService, PortfolioItem } from '@/lib/types';

function PortfolioForm({ item }: { item?: PortfolioItem }) {
  return (
    <form action={savePortfolio.bind(null, item?.id ?? null)} className="grid gap-4 sm:grid-cols-2">
      <TextField name="brand_name" label="Marca" defaultValue={item?.brand_name} required />
      <div>
        <label className="etiqueta" htmlFor={`mt-${item?.id ?? 'n'}`}>Tipo de material</label>
        <select id={`mt-${item?.id ?? 'n'}`} name="media_type" defaultValue={item?.media_type ?? 'image'} className="campo">
          <option value="image">Fotografía</option>
          <option value="video">Video</option>
          <option value="link">Solo enlace</option>
        </select>
      </div>
      <ImageUpload name="logo_url" label="Logotipo" defaultValue={item?.logo_url ?? ''} folder="marcas" />
      <ImageUpload name="media_url" label="Foto o video" defaultValue={item?.media_url ?? ''} folder="portafolio" accept="image/*,video/*" />
      <TextField name="link_url" label="Enlace a la publicación" defaultValue={item?.link_url} type="url" />
      <TextArea name="description" label="Descripción breve" defaultValue={item?.description} rows={2} />
      <Checkbox name="published" label="Publicado" defaultChecked={item?.published ?? true} />
      <div className="sm:col-span-2"><SubmitButton>{item ? 'Guardar cambios' : 'Agregar al portafolio'}</SubmitButton></div>
    </form>
  );
}

export default async function AdminCollab() {
  const { db } = await requireAdmin();
  const [{ data: s }, { data: p }] = await Promise.all([
    db.from('collaboration_services').select('*').order('sort_order'),
    db.from('portfolio_items').select('*').order('sort_order'),
  ]);
  const services = (s ?? []) as CollabService[];
  const portfolio = (p ?? []) as PortfolioItem[];

  return (
    <>
      <PageTitle title="Colaboraciones" />
      <div className="grid gap-6">
        <Card title="Servicios que ofrece">
          <ul className="divide-y divide-beige-100">
            {services.map((sv, i) => (
              <li key={sv.id} className="flex flex-wrap items-start gap-3 py-4">
                <div className="flex flex-col">
                  <form action={moveItem.bind(null, 'collaboration_services', sv.id, -1)}><button aria-label="Subir" disabled={i === 0} className="grid h-8 w-8 place-items-center rounded-full hover:bg-beige-50 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button></form>
                  <form action={moveItem.bind(null, 'collaboration_services', sv.id, 1)}><button aria-label="Bajar" disabled={i === services.length - 1} className="grid h-8 w-8 place-items-center rounded-full hover:bg-beige-50 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button></form>
                </div>
                <form action={saveService.bind(null, sv.id)} className="grid flex-1 gap-2 sm:grid-cols-[1fr_1.4fr_auto_auto] sm:items-center">
                  <input name="title" defaultValue={sv.title} className="campo py-2" aria-label="Servicio" />
                  <input name="description" defaultValue={sv.description ?? ''} placeholder="Descripción (opcional)" className="campo py-2" aria-label="Descripción" />
                  <Checkbox name="active" label="Visible" defaultChecked={sv.active} />
                  <SubmitButton className="btn-suave py-2 text-[14px]">Guardar</SubmitButton>
                </form>
                <form action={deleteService.bind(null, sv.id)} className="self-center"><ConfirmButton message={`¿Eliminar «${sv.title}»?`}>Eliminar</ConfirmButton></form>
              </li>
            ))}
          </ul>
          <form action={saveService.bind(null, null)} className="mt-4 flex flex-wrap gap-2 border-t border-beige-100 pt-4">
            <input name="title" placeholder="Nuevo servicio" className="campo max-w-sm py-2" aria-label="Nuevo servicio" required />
            <SubmitButton className="btn-primario py-2 text-[14px]">Agregar</SubmitButton>
          </form>
        </Card>

        <Card title="Portafolio comercial">
          <p className="mb-5 text-[15px] text-tinta-700">Agrega solo marcas con las que Ericka haya colaborado de verdad.</p>
          <div className="grid gap-6">
            {portfolio.map((item, i) => (
              <details key={item.id} className="rounded-xl border border-beige-100 p-4">
                <summary className="cursor-pointer font-medium">
                  {item.brand_name}{!item.published && <span className="ml-2 text-[13px] font-normal text-tinta-700">(oculto)</span>}
                </summary>
                <div className="mt-3 flex items-center gap-1">
                  <form action={moveItem.bind(null, 'portfolio_items', item.id, -1)}><button aria-label="Mover antes" disabled={i === 0} className="grid h-8 w-8 place-items-center rounded-full hover:bg-beige-50 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button></form>
                  <form action={moveItem.bind(null, 'portfolio_items', item.id, 1)}><button aria-label="Mover después" disabled={i === portfolio.length - 1} className="grid h-8 w-8 place-items-center rounded-full hover:bg-beige-50 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button></form>
                </div>
                <div className="mt-4"><PortfolioForm item={item} /></div>
                <form action={deletePortfolio.bind(null, item.id)} className="mt-3"><ConfirmButton message={`¿Eliminar «${item.brand_name}» del portafolio?`}>Eliminar del portafolio</ConfirmButton></form>
              </details>
            ))}
          </div>
          <div className="mt-6 border-t border-beige-100 pt-6">
            <h3 className="mb-4 font-sans text-[16px] font-semibold">Agregar marca</h3>
            <PortfolioForm />
          </div>
        </Card>
      </div>
    </>
  );
}
