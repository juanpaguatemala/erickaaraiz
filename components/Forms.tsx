'use client';

import { useActionState } from 'react';
import { submitBrandInquiry, submitContact, type FormState } from '@/app/actions';

const initial: FormState = { ok: false, message: '' };

function Field({ name, label, error, required, children }: { name: string; label: string; error?: string; required?: boolean; children?: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="etiqueta">
        {label}
        {!required && <span className="font-normal text-tinta-700/60"> (opcional)</span>}
      </label>
      {children}
      {error && <p id={`${name}-error`} className="mt-1 text-[14px] text-rosa-700">{error}</p>}
    </div>
  );
}

const input = (name: string, error?: string) => ({
  id: name,
  name,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${name}-error` : undefined,
  className: 'campo',
});

function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>No llenar <input name="sitio_web" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}

function Status({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p role="status" className={`rounded-xl px-4 py-3 text-[15px] ${state.ok ? 'bg-champagne-100 text-tinta-800' : 'bg-rosa-50 text-rosa-700'}`}>
      {state.message}
    </p>
  );
}

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, initial);
  const e = state.errors ?? {};
  if (state.ok) return <Status state={state} />;
  return (
    <form action={action} className="relative grid gap-5" noValidate>
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Nombre" error={e.name} required><input {...input('name', e.name)} autoComplete="name" required /></Field>
        <Field name="email" label="Correo electrónico" error={e.email} required><input {...input('email', e.email)} type="email" autoComplete="email" required /></Field>
      </div>
      <Field name="phone" label="Teléfono" error={e.phone}><input {...input('phone', e.phone)} type="tel" autoComplete="tel" /></Field>
      <Field name="message" label="Mensaje" error={e.message} required><textarea {...input('message', e.message)} rows={5} required /></Field>
      <Status state={state} />
      <div><button className="btn-primario" disabled={pending}>{pending ? 'Enviando…' : 'Enviar mensaje'}</button></div>
    </form>
  );
}

export function BrandForm({ services }: { services: string[] }) {
  const [state, action, pending] = useActionState(submitBrandInquiry, initial);
  const e = state.errors ?? {};
  if (state.ok) return <Status state={state} />;
  return (
    <form action={action} className="relative grid gap-5" noValidate>
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="company_name" label="Nombre de la empresa" error={e.company_name} required><input {...input('company_name', e.company_name)} autoComplete="organization" required /></Field>
        <Field name="contact_name" label="Nombre del contacto" error={e.contact_name} required><input {...input('contact_name', e.contact_name)} autoComplete="name" required /></Field>
        <Field name="email" label="Correo electrónico" error={e.email} required><input {...input('email', e.email)} type="email" autoComplete="email" required /></Field>
        <Field name="phone" label="Teléfono" error={e.phone}><input {...input('phone', e.phone)} type="tel" autoComplete="tel" /></Field>
        <Field name="collaboration_type" label="Tipo de colaboración" error={e.collaboration_type}>
          <select {...input('collaboration_type', e.collaboration_type)} defaultValue="">
            <option value="">Elige una opción</option>
            {services.map((s) => <option key={s}>{s}</option>)}
            <option>Otra</option>
          </select>
        </Field>
        <Field name="budget" label="Presupuesto estimado" error={e.budget}>
          <select {...input('budget', e.budget)} defaultValue="">
            <option value="">Elige un rango</option>
            <option>Menos de Q1,000</option>
            <option>Q1,000 – Q3,000</option>
            <option>Q3,000 – Q7,000</option>
            <option>Más de Q7,000</option>
            <option>Por definir</option>
          </select>
        </Field>
      </div>
      <Field name="description" label="Descripción de la campaña" error={e.description} required>
        <textarea {...input('description', e.description)} rows={5} required placeholder="Producto, objetivo, fechas y redes en las que te interesa aparecer." />
      </Field>
      <Status state={state} />
      <div><button className="btn-primario" disabled={pending}>{pending ? 'Enviando…' : 'Enviar propuesta'}</button></div>
    </form>
  );
}
