export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-[36px]">{title}</h1>
      {children}
    </div>
  );
}

export function Card({ title, children, className = '' }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-beige-100 bg-white p-5 sm:p-6 ${className}`}>
      {title && <h2 className="mb-5 font-sans text-[18px] font-semibold text-tinta-900">{title}</h2>}
      {children}
    </section>
  );
}

export function TextField({ name, label, defaultValue, type = 'text', help, ...rest }: { name: string; label: string; defaultValue?: string | number | null; type?: string; help?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'defaultValue' | 'name' | 'type'>) {
  return (
    <div>
      <label htmlFor={name} className="etiqueta">{label}</label>
      <input id={name} name={name} type={type} defaultValue={defaultValue ?? ''} className="campo" {...rest} />
      {help && <p className="mt-1 text-[13px] text-tinta-700/70">{help}</p>}
    </div>
  );
}

export function TextArea({ name, label, defaultValue, rows = 4, help }: { name: string; label: string; defaultValue?: string | null; rows?: number; help?: string }) {
  return (
    <div>
      <label htmlFor={name} className="etiqueta">{label}</label>
      <textarea id={name} name={name} rows={rows} defaultValue={defaultValue ?? ''} className="campo" />
      {help && <p className="mt-1 text-[13px] text-tinta-700/70">{help}</p>}
    </div>
  );
}

export function Checkbox({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-[15px]">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-4 w-4 accent-rosa-600" /> {label}
    </label>
  );
}

export function StatusPill({ status }: { status: string }) {
  const tone: Record<string, string> = {
    pagado: 'bg-emerald-50 text-emerald-800', entregado: 'bg-emerald-50 text-emerald-800', enviado: 'bg-sky-50 text-sky-800',
    pendiente: 'bg-champagne-100 text-tinta-800', nuevo: 'bg-champagne-100 text-tinta-800', en_conversacion: 'bg-sky-50 text-sky-800',
    fallido: 'bg-rosa-100 text-rosa-700', cancelado: 'bg-beige-100 text-tinta-700', descartado: 'bg-beige-100 text-tinta-700', cerrado: 'bg-emerald-50 text-emerald-800',
  };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[13px] ${tone[status] ?? 'bg-beige-100'}`}>{status.replace('_', ' ')}</span>;
}
