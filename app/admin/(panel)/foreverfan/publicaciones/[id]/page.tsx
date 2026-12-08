import { notFound } from 'next/navigation';
import { FFNav } from '@/components/admin/foreverfan/FFNav';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Card, PageTitle, TextArea, TextField } from '@/components/admin/ui';
import { saveFFPost } from '@/app/admin/foreverfan-actions';
import { requireAdmin } from '@/lib/admin-auth';
import { KIND_LABEL, type FFKind, type FFPost } from '@/lib/foreverfan';

export const dynamic = 'force-dynamic';
const KINDS: FFKind[] = ['alerta', 'tip', 'curiosidad', 'historia'];
const TZS = [
  { v: 'America/Guatemala', l: 'Guatemala' },
  { v: 'America/Mexico_City', l: 'Ciudad de México' },
  { v: 'America/New_York', l: 'Nueva York' },
  { v: 'America/Los_Angeles', l: 'Los Ángeles' },
];

function local(iso: string | null, tz: string) {
  if (!iso) return { date: '', time: '' };
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
  return { date, time };
}

export default async function FFPostEdit({ params, searchParams }: PageProps<'/admin/foreverfan/publicaciones/[id]'>) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { db } = await requireAdmin();
  let post: Partial<FFPost> = { kind: (KINDS.includes(sp.tipo as FFKind) ? sp.tipo : 'alerta') as FFKind, priority: 'normal', status: 'borrador', event_tz: 'America/Guatemala' };
  if (id !== 'nuevo') {
    const { data } = await db.from('ff_posts').select('*').eq('id', id).maybeSingle();
    if (!data) notFound();
    post = data as FFPost;
  }
  const ev = local(post.event_at ?? null, post.event_tz || 'America/Guatemala');
  const pub = local(post.publish_at ?? null, 'America/Guatemala');
  const exp = local(post.expires_at ?? null, 'America/Guatemala');

  return (
    <>
      <PageTitle title={id === 'nuevo' ? 'Nueva publicación' : 'Editar publicación'} />
      <FFNav />
      <form action={saveFFPost} className="grid gap-6">
        {post.id && <input type="hidden" name="id" value={post.id} />}
        <Card>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor="kind" className="etiqueta">Sección</label>
              <select id="kind" name="kind" defaultValue={post.kind} className="campo">
                {KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="status" className="etiqueta">Estado</label>
              <select id="status" name="status" defaultValue={post.status} className="campo">
                <option value="borrador">Borrador</option>
                <option value="publicado">Publicado</option>
                <option value="oculto">Oculto</option>
                <option value="archivado">Archivado</option>
              </select>
            </div>
            <div>
              <label htmlFor="priority" className="etiqueta">Prioridad</label>
              <select id="priority" name="priority" defaultValue={post.priority} className="campo">
                <option value="urgente">Urgente (aparece primero)</option>
                <option value="alta">Importante</option>
                <option value="normal">Normal</option>
              </select>
            </div>
          </div>
          <div className="mt-5 grid gap-5">
            <TextField name="title" label="Título" defaultValue={post.title} required maxLength={200} />
            <TextField name="slug" label="Dirección (opcional)" defaultValue={post.slug} help="Se genera del título si lo dejas vacío. Solo minúsculas, números y guiones." />
            <TextField name="category" label="Categoría (opcional)" defaultValue={post.category} help="Ej.: Preventas, Viaje, Historia del grupo." />
            <TextArea name="summary" label="Resumen" defaultValue={post.summary} rows={2} />
            <TextArea name="body" label="Contenido completo" defaultValue={post.body} rows={12} help="Usa una línea en blanco entre párrafos, «- » al inicio para listas, «## » para subtítulos y **texto** para negritas." />
            <ImageUpload name="image" label="Imagen (opcional)" defaultValue={post.image ?? ''} folder="foreverfan/publicaciones" help="Usa solo imágenes propias o autorizadas." />
          </div>
        </Card>

        <Card title="Fechas">
          <div className="grid gap-5 sm:grid-cols-3">
            <TextField name="event_date" label="Fecha del acontecimiento" type="date" defaultValue={ev.date} />
            <TextField name="event_time" label="Hora" type="time" defaultValue={ev.time} />
            <div>
              <label htmlFor="event_tz" className="etiqueta">Zona horaria</label>
              <select id="event_tz" name="event_tz" defaultValue={post.event_tz ?? 'America/Guatemala'} className="campo">
                {TZS.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
              </select>
            </div>
            <TextField name="publish_date" label="Publicar desde (hora de Guatemala)" type="date" defaultValue={pub.date} help="Vacío = ahora. Una fecha futura la programa." />
            <TextField name="publish_time" label="Hora de publicación" type="time" defaultValue={pub.time} />
            <span />
            <TextField name="expires_date" label="Vence el (opcional)" type="date" defaultValue={exp.date} help="Después de esta fecha deja de mostrarse." />
            <TextField name="expires_time" label="Hora de vencimiento" type="time" defaultValue={exp.time} />
          </div>
        </Card>

        <Card title="Enlaces">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField name="link_url" label="Enlace oficial (https://…)" defaultValue={post.link_url} />
            <TextField name="link_label" label="Texto del botón" defaultValue={post.link_label} help="Ej.: Ir a Ticketmaster México" />
            <TextField name="video_url" label="Video de YouTube o Vimeo (opcional)" defaultValue={post.video_url} />
          </div>
        </Card>
        <div><SubmitButton>Guardar publicación</SubmitButton></div>
      </form>
    </>
  );
}
