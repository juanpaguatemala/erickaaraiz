import { LeafSprig, Wave } from './Decor';

/** Encabezado de las páginas internas: banda rosada, título serif y palabra manuscrita. */
export function PageHero({ title, script, subtitle }: { title: string; script?: string; subtitle?: string }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-rosa-100 via-rosa-50 to-champagne-200">
      <LeafSprig className="pointer-events-none absolute -right-6 top-4 h-48 w-36 text-rosa-300/70 sm:right-10" />
      <LeafSprig className="pointer-events-none absolute -left-10 bottom-0 h-40 w-28 -scale-x-100 text-rosa-300/50" />
      <div className="contenedor relative pb-20 pt-14 text-center md:pb-24 md:pt-20">
        <h1 className="text-[clamp(38px,6vw,64px)]">
          {title} {script && <span className="manuscrita text-[1.15em]">{script}</span>}
        </h1>
        {subtitle && <p className="mx-auto mt-4 max-w-xl text-[17px] text-tinta-700">{subtitle}</p>}
      </div>
      <Wave className="absolute inset-x-0 bottom-0 h-10 w-full text-rosa-50 md:h-14" />
    </section>
  );
}

export function SectionTitle({ title, script, subtitle, align = 'center' }: { title: string; script?: string; subtitle?: string; align?: 'center' | 'left' }) {
  return (
    <div className={align === 'center' ? 'text-center' : ''}>
      <h2 className={`flex items-center gap-4 text-[clamp(30px,4.5vw,44px)] ${align === 'center' ? 'justify-center' : ''}`}>
        {align === 'center' && <span aria-hidden="true" className="hidden h-px w-10 bg-rosa-300 sm:block" />}
        <span>{title} {script && <span className="manuscrita text-[1.2em]">{script}</span>}</span>
        {align === 'center' && <span aria-hidden="true" className="hidden h-px w-10 bg-rosa-300 sm:block" />}
      </h2>
      {subtitle && <p className={`mt-2 text-tinta-700 ${align === 'center' ? 'mx-auto max-w-xl' : 'max-w-lg'}`}>{subtitle}</p>}
    </div>
  );
}
