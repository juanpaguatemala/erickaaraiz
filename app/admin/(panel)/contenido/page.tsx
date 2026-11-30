import { saveSettings } from '@/app/admin/actions';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Card, PageTitle, TextArea, TextField } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { mergeSettings } from '@/lib/settings';
import { formatGTQ } from '@/lib/format';
import { priceWithShipping, salePrice } from '@/lib/pricing';

export default async function ContentPage() {
  const { db } = await requireAdmin();
  const { data } = await db.from('site_settings').select('key, value');
  const s = mergeSettings(data);

  return (
    <>
      <PageTitle title="Contenido y redes" />
      <p className="-mt-4 mb-8 max-w-2xl text-[15px] text-tinta-700">Lo que dejes vacío no se muestra en el sitio. Escribe solo información real de Ericka.</p>
      <div className="grid gap-6">
        <Card title="Portada">
          <form action={saveSettings.bind(null, 'site')} className="grid gap-5">
            <ImageUpload name="heroImage" label="Fotografía principal" defaultValue={s.site.heroImage} folder="sitio" help="Vertical, idealmente 1200 × 1600 px." />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField name="brandName" label="Nombre que se muestra" defaultValue={s.site.brandName} required />
              <TextField name="tagline" label="Frase principal" defaultValue={s.site.tagline} />
            </div>
            <TextArea name="welcomeText" label="Mensaje de bienvenida (debajo de la frase)" defaultValue={s.site.welcomeText} rows={3} />
            <TextField name="welcomeTitle" label="Título de la presentación" defaultValue={s.site.welcomeTitle} />
            <TextArea name="intro" label="Breve presentación personal" defaultValue={s.site.intro} rows={4} />
            <div><SubmitButton /></div>
          </form>
        </Card>

        <Card title="Sobre mí">
          <form action={saveSettings.bind(null, 'about')} className="grid gap-5">
            <ImageUpload name="photo" label="Fotografía de la sección" defaultValue={s.about.photo} folder="sitio" help="Si la dejas vacía se usa la foto de portada." />
            <TextArea name="bio" label="Biografía" defaultValue={s.about.bio} rows={5} />
            <TextArea name="history" label="Mi historia" defaultValue={s.about.history} rows={5} />
            <TextArea name="interests" label="Lo que me interesa" defaultValue={s.about.interests} />
            <TextArea name="beauty" label="Belleza y cuidado personal" defaultValue={s.about.beauty} />
            <TextArea name="home" label="Hogar y estilo de vida" defaultValue={s.about.home} />
            <TextArea name="philosophy" label="Filosofía y valores" defaultValue={s.about.philosophy} />
            <div><SubmitButton /></div>
          </form>
        </Card>

        <Card title="Redes sociales y contacto">
          <form action={saveSettings.bind(null, 'social')} className="grid gap-5 sm:grid-cols-2">
            <TextField name="instagram" label="Instagram (enlace completo)" defaultValue={s.social.instagram} type="url" placeholder="https://instagram.com/…" />
            <TextField name="facebook" label="Facebook" defaultValue={s.social.facebook} type="url" placeholder="https://facebook.com/…" />
            <TextField name="tiktok" label="TikTok" defaultValue={s.social.tiktok} type="url" placeholder="https://tiktok.com/@…" />
            <TextField name="youtube" label="YouTube" defaultValue={s.social.youtube} type="url" />
            <TextField name="whatsapp" label="WhatsApp" defaultValue={s.social.whatsapp} help="8 dígitos (se agrega 502) o con código de país." inputMode="tel" />
            <TextField name="email" label="Correo de contacto" defaultValue={s.social.email} type="email" />
            <div className="sm:col-span-2"><SubmitButton /></div>
          </form>
        </Card>

        <Card title="Colaboraciones y Media Kit">
          <form action={saveSettings.bind(null, 'collab')} className="grid gap-5">
            <TextArea name="intro" label="Texto de «Trabajemos juntos»" defaultValue={s.collab.intro} rows={3} />
            <div><SubmitButton /></div>
          </form>
          <form action={saveSettings.bind(null, 'mediakit')} className="mt-8 grid gap-5 border-t border-beige-100 pt-6">
            <ImageUpload name="url" label="Archivo del Media Kit (PDF)" defaultValue={s.mediakit.url} folder="mediakit" accept="application/pdf" />
            <TextField name="note" label="Nota bajo el botón de descarga" defaultValue={s.mediakit.note} placeholder="Actualizado a…" />
            <div><SubmitButton /></div>
          </form>
        </Card>

        <Card title="Precios y envío">
          <form action={saveSettings.bind(null, 'commerce')} className="grid gap-5 sm:grid-cols-3">
            <TextField name="markupPercent" label="Recargo comercial (%)" defaultValue={s.commerce.markupPercent} inputMode="decimal" />
            <TextField name="shippingFee" label="Envío (Q)" defaultValue={s.commerce.shippingFee} inputMode="decimal" />
            <div>
              <label htmlFor="shippingMode" className="etiqueta">Cobro del envío</label>
              <select id="shippingMode" name="shippingMode" defaultValue={s.commerce.shippingMode} className="campo">
                <option value="por_pedido">Una vez por pedido</option>
                <option value="por_producto">Por cada producto</option>
              </select>
            </div>
            <p className="text-[14px] text-tinta-700 sm:col-span-3">
              Ejemplo con la configuración actual: precio del proveedor Q100.00 → precio de venta {formatGTQ(salePrice(100, s.commerce))} → con envío {formatGTQ(priceWithShipping(100, s.commerce))}.
            </p>
            <div className="sm:col-span-3"><SubmitButton /></div>
          </form>
        </Card>
      </div>
    </>
  );
}
