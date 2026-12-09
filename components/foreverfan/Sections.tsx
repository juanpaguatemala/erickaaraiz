import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, BellRing, CalendarDays, Gift, MapPin, Music2, Sparkles } from 'lucide-react';
import { formatEventDate, postUrl, type FFPost } from '@/lib/foreverfan';
import type { FFMemoryPublic } from '@/lib/foreverfan-data';
import { Equalizer, FiveSilhouettes, Ticket } from './Graphics';

/** Encabezado de sección: nombre en serif y frase manuscrita. */
export function SectionHead({ name, script, lead, id }: { name: string; script?: string; lead?: string; id: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <h2 id={id} className="text-[clamp(32px,4.5vw,46px)] leading-tight text-ciruela-800">
        {name} {script && <span className="manuscrita mt-1 block text-[1.05em]">{script}</span>}
      </h2>
      {lead && <p className="mt-3 text-[18px] text-tinta-700">{lead}</p>}
    </div>
  );
}

export function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-white via-rosa-50 to-champagne-100 p-10 text-center shadow-tarjeta">
      <Equalizer className="mx-auto h-7 w-16 text-rosa-300" />
      <p className="mt-4 font-serif text-[26px] text-ciruela-800">{title}</p>
      <p className="mx-auto mt-2 max-w-xl text-[17px] text-tinta-700">{text}</p>
      <p className="mt-5 inline-block rounded-full bg-white px-4 py-1.5 text-[14px] text-ciruela-700 ring-1 ring-rosa-200">Próximamente</p>
    </div>
  );
}

function Thumb({ post, className = '' }: { post: FFPost; className?: string }) {
  if (post.image) return <Image src={post.image} alt="" width={640} height={400} className={`w-full object-cover ${className}`} />;
  return (
    <div className={`grid w-full place-items-center bg-gradient-to-br from-rosa-100 via-rosa-50 to-champagne-100 ${className}`} aria-hidden="true">
      <FiveSilhouettes className="h-16 w-28 text-rosa-300" />
    </div>
  );
}

export function AlertList({ posts }: { posts: FFPost[] }) {
  if (!posts.length) return <ComingSoon title="Sin alertas por ahora" text="Aquí publicaremos preventas, fechas y avisos importantes en cuanto se anuncien." />;
  return (
    <ul className="grid gap-5">
      {posts.map((p) => (
        <li key={p.id} className={`grid gap-5 overflow-hidden rounded-3xl bg-white p-5 shadow-tarjeta sm:p-7 md:grid-cols-[1fr_auto] md:items-center ${p.priority === 'urgente' ? 'ring-2 ring-rosa-400' : ''}`}>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              {p.priority === 'urgente' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rosa-500 px-3 py-1 font-medium text-white"><BellRing className="h-3.5 w-3.5" /> Urgente</span>
              )}
              {p.priority === 'alta' && <span className="rounded-full bg-rosa-100 px-3 py-1 font-medium text-ciruela-700">Importante</span>}
              <span className="text-tinta-700/80">Publicado {new Intl.DateTimeFormat('es-GT', { day: 'numeric', month: 'long' }).format(new Date(p.publish_at))}</span>
            </div>
            <h3 className="mt-3 text-[clamp(22px,3vw,28px)] leading-snug text-ciruela-800">
              <Link href={postUrl(p)} className="hover:text-rosa-700">{p.title}</Link>
            </h3>
            {p.summary && <p className="mt-2 text-[17px] text-tinta-700">{p.summary}</p>}
            {p.event_at && (
              <p className="mt-3 inline-flex items-center gap-2 text-[15px] font-medium text-ciruela-700">
                <CalendarDays className="h-4 w-4" /> {formatEventDate(p.event_at, p.event_tz)}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2 md:flex-col">
            {p.link_url && (
              <a href={`/foreverfan/ir/${p.id}`} target="_blank" rel="noopener noreferrer" className="btn-primario gap-2 px-5 py-2.5 text-[15px]">
                {p.link_label || 'Enlace oficial'} <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
            <Link href={postUrl(p)} className="btn-suave px-5 py-2.5 text-[15px]">Ver detalles</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function PostCards({ posts, empty }: { posts: FFPost[]; empty: { title: string; text: string } }) {
  if (!posts.length) return <ComingSoon {...empty} />;
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p) => (
        <li key={p.id} className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-tarjeta">
          <Link href={postUrl(p)} className="block overflow-hidden">
            <Thumb post={p} className="aspect-[16/10] transition-transform duration-500 group-hover:scale-[1.03]" />
          </Link>
          <div className="flex flex-1 flex-col p-6">
            {p.category && <p className="text-[13px] text-rosa-600">{p.category}</p>}
            <h3 className="mt-1 text-[22px] leading-snug text-ciruela-800">
              <Link href={postUrl(p)} className="hover:text-rosa-700">{p.title}</Link>
            </h3>
            {p.summary && <p className="mt-2 flex-1 text-[16px] text-tinta-700">{p.summary}</p>}
            <Link href={postUrl(p)} className="mt-4 text-[15px] font-medium text-rosa-700 underline-offset-4 hover:underline">Leer más</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Carrusel horizontal (se desliza en móvil y escritorio). */
export function CuriosityCarousel({ posts }: { posts: FFPost[] }) {
  if (!posts.length) return <ComingSoon title="¿Sabías que…?" text="Muy pronto compartiremos curiosidades, historias y datos de la música que nos une." />;
  return (
    <ul className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8" aria-label="Curiosidades">
      {posts.map((p) => (
        <li key={p.id} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]">
          <Link href={postUrl(p)} className="flex h-full flex-col rounded-3xl bg-gradient-to-br from-white to-rosa-50 p-7 shadow-tarjeta ring-1 ring-white transition-transform hover:-translate-y-1">
            <Sparkles className="h-6 w-6 text-rosa-400" strokeWidth={1.5} />
            <p className="mt-3 font-script text-[30px] leading-none text-rosa-500">¿Sabías que…?</p>
            <h3 className="mt-3 text-[21px] leading-snug text-ciruela-800">{p.title}</h3>
            {p.summary && <p className="mt-2 text-[15px] text-tinta-700">{p.summary}</p>}
            <span className="mt-auto pt-4 text-[14px] font-medium text-rosa-700">Leer curiosidad</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function MemoryGallery({ memories }: { memories: FFMemoryPublic[] }) {
  if (!memories.length) return null;
  return (
    <ul className="mb-12 columns-1 gap-5 sm:columns-2 lg:columns-3">
      {memories.map((m) => (
        <li key={m.id} className="mb-5 break-inside-avoid overflow-hidden rounded-3xl bg-white shadow-tarjeta">
          {m.photos[0] && <Image src={m.photos[0]} alt={m.title} width={600} height={600} className="h-auto w-full" />}
          <div className="p-5">
            <h3 className="text-[20px] leading-snug text-ciruela-800">{m.title}</h3>
            <p className="mt-2 line-clamp-6 text-[15px] text-tinta-700">{m.story}</p>
            <p className="mt-3 text-[14px] font-medium text-rosa-700">{m.name}{m.place ? ` · ${m.place}` : ''}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function MexicoBlock({ children, dateLabel, city, venue }: { children: React.ReactNode; dateLabel: string; city: string; venue: string }) {
  return (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-rosa-100 via-white to-champagne-100 px-5 py-14 text-center shadow-tarjeta sm:px-12">
      <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/70 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-rosa-200/50 blur-3xl" aria-hidden="true" />
      <div className="relative">
        <p className="font-script text-[clamp(30px,4vw,42px)] leading-none text-rosa-500">Nuestra próxima gran aventura</p>
        <h2 id="ff-mexico" className="mt-3 text-[clamp(38px,6vw,64px)] leading-tight text-ciruela-800">Rumbo a México 2027</h2>
        <div className="mx-auto mt-8 max-w-3xl">{children}</div>
        <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[17px] text-tinta-800">
          <span className="inline-flex items-center gap-2"><CalendarDays className="h-5 w-5 text-rosa-500" /> {dateLabel}</span>
          <span className="inline-flex items-center gap-2"><MapPin className="h-5 w-5 text-rosa-500" /> {venue}, {city}</span>
        </div>
      </div>
    </div>
  );
}

/** Bloque de expectativa del gran premio (sin mecánica, cantidades ni botón de participación). */
export function PrizeTeaser() {
  return (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-rosa-200 via-rosa-50 to-champagne-100 px-6 py-16 text-center shadow-tarjeta sm:px-12 sm:py-20">
      <div className="ff-sparkles pointer-events-none absolute inset-0" aria-hidden="true" />
      <Ticket className="pointer-events-none absolute -left-6 top-10 hidden sm:block h-24 w-44 -rotate-12 text-rosa-300/70" />
      <Ticket className="pointer-events-none absolute -right-8 bottom-12 hidden sm:block h-24 w-44 rotate-12 text-ciruela-600/25" />
      <Gift className="pointer-events-none absolute right-10 top-10 hidden sm:block h-14 w-14 text-rosa-400/60" strokeWidth={1.25} aria-hidden="true" />
      <Music2 className="pointer-events-none absolute bottom-10 left-12 hidden sm:block h-12 w-12 text-ciruela-600/30" strokeWidth={1.25} aria-hidden="true" />
      <div className="relative">
        <p className="text-[13px] font-medium tracking-[0.14em] text-ciruela-700 sm:text-[15px] sm:tracking-[0.2em]">FOREVER FAN BY SOY ERICKA</p>
        <h2 id="ff-premio" className="mt-4 text-[clamp(44px,8vw,84px)] leading-none text-ciruela-800">¡El gran premio!</h2>
        <p className="mt-3 font-script text-[clamp(32px,4.5vw,46px)] text-rosa-500">Los sueños sí se cumplen.</p>
        <p className="mt-6 font-serif text-[clamp(24px,3.2vw,34px)] text-ciruela-700">¡Venimos con boletos para el concierto!</p>
        <p className="mt-2 text-[17px] text-tinta-700">Ciudad de México · Abril 2027</p>
        <p className="mx-auto mt-6 max-w-2xl text-[18px] leading-relaxed text-tinta-800">
          Porque compartimos la misma pasión y sabemos lo que significa soñar durante años con ese momento, estamos preparando una sorpresa muy especial para ti.
        </p>
        <p className="mt-5 font-script text-[32px] text-rosa-500">Con cariño, Ericka ♡</p>
        <p className="mt-8 text-[clamp(20px,3vw,28px)] font-medium tracking-[0.3em] text-ciruela-800 sm:tracking-[0.5em]">MUY PRONTO</p>
        <p className="mt-2 text-[16px] text-tinta-700">Mantente pendiente de nuestras redes sociales.</p>
      </div>
    </div>
  );
}
