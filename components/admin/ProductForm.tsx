import { deleteProduct, saveProduct } from '@/app/admin/actions';
import { formatGTQ } from '@/lib/format';
import { salePrice, unitPrice, type PricingConfig } from '@/lib/pricing';
import type { Category } from '@/lib/types';
import { ConfirmButton, SubmitButton } from './SubmitButton';
import { Card, Checkbox, TextArea, TextField } from './ui';

export interface AdminProduct {
  id: string;
  provider_product_id: string;
  name: string;
  description: string | null;
  images: string[];
  provider_price: number;
  sale_price: number | null;
  availability: string;
  stock: number | null;
  category_id: number | null;
  provider_url: string | null;
  active: boolean;
  popularity: Record<string, number> | null;
  last_synced_at: string | null;
}

export function ProductForm({ product, categories, pricing }: { product?: AdminProduct; categories: Category[]; pricing: PricingConfig }) {
  return (
    <>
      <form action={saveProduct.bind(null, product?.id ?? null)} className="grid gap-6">
        <Card title="Producto">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2"><TextField name="name" label="Nombre" defaultValue={product?.name} required /></div>
            <TextField name="provider_price" label="Precio del proveedor (Q)" defaultValue={product?.provider_price} inputMode="decimal" required
              help="Lo que cuesta en CompraYa. Se usa para calcular tu ganancia." />
            <TextField name="sale_price" label="Precio final (opcional)" defaultValue={product?.sale_price ?? ''} inputMode="decimal" placeholder="Ej. 199"
              help={product
                ? `Escribe el precio exacto al que quieres venderlo. Vacío = se calcula con +${pricing.markupPercent} % (${formatGTQ(salePrice(product.provider_price, pricing))}). Precio actual en la tienda: ${formatGTQ(unitPrice(product.provider_price, product.sale_price, pricing))}.`
                : `Si lo dejas vacío, se calcula con +${pricing.markupPercent} % sobre el precio del proveedor.`} />
            <div>
              <label htmlFor="category_id" className="etiqueta">Categoría</label>
              <select id="category_id" name="category_id" defaultValue={product?.category_id ?? ''} className="campo">
                <option value="">Sin categoría</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="availability" className="etiqueta">Disponibilidad</label>
              <select id="availability" name="availability" defaultValue={product?.availability ?? 'disponible'} className="campo">
                <option value="disponible">Disponible</option>
                <option value="agotado">Agotado</option>
                <option value="consultar">Consultar</option>
              </select>
            </div>
            <TextField name="stock" label="Existencias (opcional)" defaultValue={product?.stock} inputMode="numeric" />
            <div className="sm:col-span-2"><TextArea name="description" label="Descripción" defaultValue={product?.description} rows={6} /></div>
            <div className="sm:col-span-2">
              <TextArea name="images" label="Fotografías (una URL por línea)" defaultValue={product?.images.join('\n')} rows={3}
                help="Usa solo fotografías que CompraYa GT haya autorizado para reventa, o fotos propias subidas a la galería." />
            </div>
            <Checkbox name="active" label="Visible en la tienda" defaultChecked={product?.active ?? true} />
          </div>
        </Card>
        <Card title="Datos del proveedor (no se muestran a la clienta)">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField name="provider_product_id" label="Identificador en CompraYa GT" defaultValue={product?.provider_product_id} help="Si lo dejas vacío se genera uno." />
            <TextField name="provider_url" label="URL original" defaultValue={product?.provider_url} type="url" />
          </div>
          {product?.popularity && <p className="mt-4 text-[14px] text-tinta-700">Popularidad informada por el proveedor: {Object.entries(product.popularity).map(([k, v]) => `${k}: ${v}`).join(', ')}</p>}
          {product?.last_synced_at && <p className="mt-1 text-[14px] text-tinta-700">Última importación: {new Date(product.last_synced_at).toLocaleString('es-GT')}</p>}
        </Card>
        <div><SubmitButton>{product ? 'Guardar cambios' : 'Crear producto'}</SubmitButton></div>
      </form>
      {product && (
        <form action={deleteProduct.bind(null, product.id)} className="mt-6">
          <ConfirmButton message="¿Eliminar este producto? Si tiene pedidos, solo se ocultará.">Eliminar producto</ConfirmButton>
        </form>
      )}
    </>
  );
}
