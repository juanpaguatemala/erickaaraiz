import { FFNav } from '@/components/admin/foreverfan/FFNav';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Card, Checkbox, PageTitle, TextArea, TextField } from '@/components/admin/ui';
import { saveFFSettings } from '@/app/admin/foreverfan-actions';
import { requireAdmin } from '@/lib/admin-auth';
import { FF_SECTIONS } from '@/lib/foreverfan';
import { getFFSettings } from '@/lib/foreverfan-data';

export const dynamic = 'force-dynamic';

export default async function FFSettingsAdmin({ searchParams }: PageProps<'/admin/foreverfan/ajustes'>) {
  await requireAdmin();
  const [s, sp] = await Promise.all([getFFSettings(), searchParams]);
  const hidden = new Set(s.hidden.split(','));
  return (
    <>
      <PageTitle title="Forever Fan · Ajustes" />
      <FFNav />
      {sp.ok && <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800">Ajustes guardados.</p>}
      <form action={saveFFSettings} className="grid gap-6">
        <Card title="Portada">
          <div className="grid gap-5">
            <Checkbox name="enabled" label="Página Forever Fan visible" defaultChecked={s.enabled !== 'no'} />
            <ImageUpload name="heroImage" label="Imagen de portada" defaultValue={s.heroImage} folder="foreverfan" help="Horizontal, idealmente 2560 × 1440 px. Se muestra completa, sin textos encima." />
            <ImageUpload name="heroImageMobile" label="Portada para celular (opcional)" defaultValue={s.heroImageMobile} folder="foreverfan" help="Vertical 1080 × 1350 px o cuadrada 1080 × 1080 px. En celulares se usa esta en lugar de la horizontal, para que el logo se lea grande. Si la dejas vacía, se usa la normal." />
            <TextField name="tagline" label="Frase principal" defaultValue={s.tagline} />
            <TextArea name="intro" label="Texto debajo de la frase" defaultValue={s.intro} rows={2} />
          </div>
        </Card>
        <Card title="Cuenta regresiva">
          <div className="grid gap-5 sm:grid-cols-3">
            <TextField name="eventDate" label="Fecha" type="date" defaultValue={s.eventDate} />
            <TextField name="eventTime" label="Hora" type="time" defaultValue={s.eventTime} />
            <div>
              <label htmlFor="eventTz" className="etiqueta">Zona horaria</label>
              <select id="eventTz" name="eventTz" defaultValue={s.eventTz} className="campo">
                <option value="America/Mexico_City">Ciudad de México</option>
                <option value="America/Guatemala">Guatemala</option>
              </select>
            </div>
            <TextField name="eventCity" label="Ciudad" defaultValue={s.eventCity} />
            <TextField name="eventVenue" label="Lugar" defaultValue={s.eventVenue} />
          </div>
        </Card>
        <Card title="Secciones">
          <p className="mb-4 text-[14px] text-tinta-700">Marca las secciones visibles. Para cambiar el orden, escribe los nombres internos separados por comas. «El gran premio» siempre cierra la página.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {FF_SECTIONS.map((sec) => <Checkbox key={sec.id} name={`show_${sec.id}`} label={`${sec.label} (${sec.id})`} defaultChecked={!hidden.has(sec.id)} />)}
          </div>
          <div className="mt-5"><TextField name="order" label="Orden" defaultValue={s.order} /></div>
        </Card>
        <Card title="El gran premio">
          <div>
            <label htmlFor="prizeMode" className="etiqueta">Modo</label>
            <select id="prizeMode" name="prizeMode" defaultValue={s.prizeMode} className="campo max-w-sm">
              <option value="expectativa">Campaña de expectativa («Muy pronto»)</option>
              <option value="oculto">Oculto</option>
            </select>
            <p className="mt-2 text-[13px] text-tinta-700">Sin mecánica, cantidad de boletos ni botón de participación. Las bases y el formulario del concurso se activarán en la Fase 3.</p>
          </div>
        </Card>
        <div><SubmitButton>Guardar ajustes</SubmitButton></div>
      </form>
    </>
  );
}
