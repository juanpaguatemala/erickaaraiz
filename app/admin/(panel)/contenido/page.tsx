import { saveSettings } from '@/app/admin/actions';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Card, Checkbox, PageTitle, TextArea, TextField } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { mergeSettings } from '@/lib/settings';
import { formatGTQ } from '@/lib/format';
import { salePrice } from '@/lib/pricing';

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
              <TextField name="logoSubtitle" label="Texto pequeño bajo el nombre" defaultValue={s.site.logoSubtitle} />
              <TextField name="heroTitle" label="Título de portada" defaultValue={s.site.heroTitle} />
              <TextField name="heroScript" label="Palabras en letra manuscrita" defaultValue={s.site.heroScript} help="Aparecen debajo del título, en rosa." />
            </div>
            <TextField name="tagline" label="Frase bajo el título" defaultValue={s.site.tagline} />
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

        <Card title="Cifras (sección «Sobre mí» del inicio)">
          <p className="mb-4 text-[14px] text-tinta-700">Solo datos reales y verificables, por ejemplo seguidores en Instagram. Las que dejes vacías no se muestran.</p>
          <form action={saveSettings.bind(null, 'highlights')} className="grid gap-4 sm:grid-cols-2">
            {([1, 2, 3] as const).map((n) => (
              <div key={n} className="contents">
                <TextField name={`stat${n}Value`} label={`Cifra ${n}`} defaultValue={s.highlights[`stat${n}Value`]} placeholder="Ej. 25K" />
                <TextField name={`stat${n}Label`} label={`Descripción ${n}`} defaultValue={s.highlights[`stat${n}Label`]} placeholder="Ej. Seguidoras en Instagram" />
              </div>
            ))}
            <div className="sm:col-span-2"><SubmitButton /></div>
          </form>
        </Card>

        <Card title="Instagram en la galería">
          <p className="mb-4 text-[14px] text-tinta-700">
            En Instagram abre la publicación o el reel, toca los tres puntos y luego «Copiar enlace». Pega un enlace por línea, hasta 12, en el orden en que quieres que aparezcan.
          </p>
          <form action={saveSettings.bind(null, 'instagram')} className="grid gap-4">
            <TextArea name="posts" label="Enlaces de publicaciones" defaultValue={s.instagram.posts} rows={6}
              help="Ejemplo: https://www.instagram.com/p/ABC123xyz/ — las cuentas deben ser públicas para que se vean." />
            <div><SubmitButton /></div>
          </form>
        </Card>

        <Card title="Testimonios">
          <p className="mb-4 text-[14px] text-tinta-700">Agrega solo opiniones reales, con permiso de quien las escribió. Si no hay ninguno, la sección no aparece.</p>
          <form action={saveSettings.bind(null, 'testimonials')} className="grid gap-6">
            {([1, 2, 3] as const).map((n) => (
              <div key={n} className="grid gap-4 rounded-xl border border-beige-100 p-4 sm:grid-cols-[1fr_auto]">
                <div className="grid gap-4">
                  <TextField name={`t${n}Name`} label={`Nombre ${n}`} defaultValue={s.testimonials[`t${n}Name`]} />
                  <TextArea name={`t${n}Text`} label="Testimonio" defaultValue={s.testimonials[`t${n}Text`]} rows={2} />
                </div>
                <ImageUpload name={`t${n}Photo`} label="Foto (opcional)" defaultValue={s.testimonials[`t${n}Photo`]} folder="testimonios" />
              </div>
            ))}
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

        <Card title="Precios">
          <form action={saveSettings.bind(null, 'commerce')} className="grid gap-5 sm:grid-cols-3">
            <TextField name="markupPercent" label="Recargo comercial (%)" defaultValue={s.commerce.markupPercent} inputMode="decimal" />
            <input type="hidden" name="shippingFee" value={s.commerce.shippingFee} />
            <input type="hidden" name="shippingMode" value={s.commerce.shippingMode} />
            <p className="text-[14px] text-tinta-700 sm:col-span-2 sm:self-end">
              Ejemplo: precio del proveedor Q100.00 → precio de venta {formatGTQ(salePrice(100, s.commerce))}. Los productos con «Precio final» no usan este recargo.
            </p>
            <div className="sm:col-span-3"><SubmitButton /></div>
          </form>
        </Card>

        <Card title="Pago por transferencia y WhatsApp">
          <form action={saveSettings.bind(null, 'payments')} className="grid gap-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Checkbox name="transferEnabled" label="Ofrecer pago por transferencia" defaultChecked={s.payments.transferEnabled !== 'no'} />
              <TextField name="transferDiscount" label="Descuento por transferencia (%)" defaultValue={s.payments.transferDiscount} inputMode="decimal" help="Se aplica sobre los productos, no sobre el envío. Pon 0 para no dar descuento." />
            </div>
            {[1, 2].map((n) => (
              <div key={n} className="grid gap-4 rounded-xl border border-beige-100 p-4 sm:grid-cols-2">
                <TextField name={`bank${n}Name`} label={`Cuenta ${n}: banco`} defaultValue={s.payments[`bank${n}Name` as 'bank1Name']} />
                <TextField name={`bank${n}Type`} label="Tipo de cuenta" defaultValue={s.payments[`bank${n}Type` as 'bank1Type']} />
                <TextField name={`bank${n}Number`} label="Número de cuenta" defaultValue={s.payments[`bank${n}Number` as 'bank1Number']} help={n === 2 ? 'Déjalo vacío para mostrar solo una cuenta.' : undefined} />
                <TextField name={`bank${n}Holder`} label="A nombre de" defaultValue={s.payments[`bank${n}Holder` as 'bank1Holder']} />
              </div>
            ))}
            <TextField name="whatsapp" label="WhatsApp de ventas (con código de país)" defaultValue={s.payments.whatsapp} inputMode="tel"
              help="Ejemplo: 50237588450. Se usa en «¿Le urge la entrega?» y para enviar comprobantes." />
            <div><SubmitButton /></div>
          </form>
        </Card>

        <Card title="Semilla Mía">
          <form action={saveSettings.bind(null, 'semilla')} className="grid gap-5">
            <Checkbox name="enabled" label="Recibir pedidos de Semilla Mía" defaultChecked={s.semilla.enabled !== 'no'} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="minOrder" label="Pedido mínimo en productos (Q)" defaultValue={s.semilla.minOrder} inputMode="decimal" help="Pon 0 para no pedir mínimo." />
              <TextField name="cardSurcharge" label="Recargo por pago con tarjeta (%)" defaultValue={s.semilla.cardSurcharge} inputMode="decimal" help="Por transferencia se cobra el precio normal." />
            </div>
            <TextArea name="intro" label="Texto de presentación" defaultValue={s.semilla.intro} rows={2} />
            <div className="grid gap-4 rounded-xl border border-beige-100 p-4">
              <Checkbox name="kitsEnabled" label="Mostrar canastas" defaultChecked={s.semilla.kitsEnabled !== 'no'} />
              <TextField name="kitsTitle" label="Título de la sección" defaultValue={s.semilla.kitsTitle} />
              <TextArea name="kits" label="Canastas" defaultValue={s.semilla.kits} rows={5}
                help="Una línea por canasta: Nombre | precio | detalle | incluye (separado por comas) | imagen. La imagen es una dirección, por ejemplo /semilla-mia/mini-palangana.webp." />
            </div>
            <TextArea name="products" label="Productos y precios" defaultValue={s.semilla.products} rows={13}
              help="Una línea por producto: Nombre | precio bolsa 4 oz | precio libra. Ejemplo: Maní salado | 10 | 30. Deja un precio vacío si no se vende en esa presentación." />
            <div><SubmitButton /></div>
          </form>
        </Card>

        <Card title="Opciones de entrega">
          <form action={saveSettings.bind(null, 'shipping')} className="grid gap-6">
            <div className="grid gap-4 rounded-xl border border-beige-100 p-4">
              <Checkbox name="pickupEnabled" label="Recoger en tienda (gratis)" defaultChecked={s.shipping.pickupEnabled !== 'no'} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name="pickupAddress" label="Dirección" defaultValue={s.shipping.pickupAddress} />
                <TextField name="pickupHours" label="Horario" defaultValue={s.shipping.pickupHours} />
              </div>
            </div>
            <div className="grid gap-4 rounded-xl border border-beige-100 p-4">
              <Checkbox name="forzaEnabled" label="Envío por Forza" defaultChecked={s.shipping.forzaEnabled !== 'no'} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name="forzaCapital" label="Departamento de Guatemala (Q)" defaultValue={s.shipping.forzaCapital} inputMode="decimal" />
                <TextField name="forzaDepartamentos" label="Otros departamentos (Q)" defaultValue={s.shipping.forzaDepartamentos} inputMode="decimal" />
              </div>
            </div>
            <div className="grid gap-4 rounded-xl border border-beige-100 p-4">
              <Checkbox name="cargoEnabled" label="Envío por Cargo Expreso" defaultChecked={s.shipping.cargoEnabled !== 'no'} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name="cargoCapital" label="Departamento de Guatemala (Q)" defaultValue={s.shipping.cargoCapital} inputMode="decimal" />
                <TextField name="cargoDepartamentos" label="Otros departamentos (Q)" defaultValue={s.shipping.cargoDepartamentos} inputMode="decimal" />
              </div>
            </div>
            <TextField name="freeShippingFrom" label="Envío gratis desde (Q)" defaultValue={s.shipping.freeShippingFrom} inputMode="decimal"
              help="Subtotal a partir del cual Forza y Cargo Expreso son gratis. Pon 0 para no ofrecer envío gratis." />
            <div><SubmitButton /></div>
          </form>
        </Card>
      </div>
    </>
  );
}
