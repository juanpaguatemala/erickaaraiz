import { setInquiryStatus, toggleMessageRead } from '@/app/admin/actions';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Card, PageTitle, StatusPill } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin-auth';
import { formatDate } from '@/lib/format';

export default async function AdminMessages() {
  const { db } = await requireAdmin();
  const [{ data: inquiries }, { data: messages }] = await Promise.all([
    db.from('brand_inquiries').select('*').order('created_at', { ascending: false }).limit(100),
    db.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(100),
  ]);

  return (
    <>
      <PageTitle title="Mensajes" />
      <div className="grid gap-6">
        <Card title="Propuestas de marcas">
          <div id="marcas" />
          {!inquiries?.length ? <p className="text-tinta-700">Aún no hay propuestas.</p> : (
            <ul className="divide-y divide-beige-100">
              {inquiries.map((m) => (
                <li key={m.id} className="py-4 text-[15px]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-medium">{m.company_name}</span>
                    <StatusPill status={m.status} />
                    <span className="ml-auto text-[13px] text-tinta-700/70">{formatDate(m.created_at)}</span>
                  </div>
                  <p className="mt-1 text-tinta-700">
                    {m.contact_name}, <a className="text-rosa-700" href={`mailto:${m.email}`}>{m.email}</a>{m.phone && <>, <a className="text-rosa-700" href={`tel:${m.phone}`}>{m.phone}</a></>}
                  </p>
                  <p className="mt-1 text-tinta-700">{[m.collaboration_type, m.budget].filter(Boolean).join(' / ')}</p>
                  <p className="mt-2 whitespace-pre-line">{m.description}</p>
                  <form action={setInquiryStatus.bind(null, m.id)} className="mt-3 flex items-center gap-2">
                    <select name="status" defaultValue={m.status} className="campo w-auto py-1.5 text-[14px]" aria-label="Estado de la propuesta">
                      <option value="nuevo">Nuevo</option><option value="en_conversacion">En conversación</option><option value="cerrado">Cerrado</option><option value="descartado">Descartado</option>
                    </select>
                    <SubmitButton className="btn-suave py-1.5 text-[14px]">Actualizar</SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Mensajes de contacto">
          {!messages?.length ? <p className="text-tinta-700">Aún no hay mensajes.</p> : (
            <ul className="divide-y divide-beige-100">
              {messages.map((m) => (
                <li key={m.id} className={`py-4 text-[15px] ${m.read ? 'opacity-70' : ''}`}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-medium">{m.name}</span>
                    {!m.read && <StatusPill status="nuevo" />}
                    <span className="ml-auto text-[13px] text-tinta-700/70">{formatDate(m.created_at)}</span>
                  </div>
                  <p className="mt-1 text-tinta-700"><a className="text-rosa-700" href={`mailto:${m.email}`}>{m.email}</a>{m.phone && <>, <a className="text-rosa-700" href={`tel:${m.phone}`}>{m.phone}</a></>}</p>
                  <p className="mt-2 whitespace-pre-line">{m.message}</p>
                  <form action={toggleMessageRead.bind(null, m.id, !m.read)} className="mt-2">
                    <button className="text-[14px] text-rosa-700 hover:underline">{m.read ? 'Marcar como no leído' : 'Marcar como leído'}</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
