import Link from 'next/link';
import { ArrowRight, Flower2, Gem, Heart, House, Quote, Sparkles, Star, Users } from 'lucide-react';
import { FaceLine, LeafSprig, Lotus, Wave } from '@/components/Decor';
import { ContactForm } from '@/components/Forms';
import { SectionTitle } from '@/components/PageHero';
import { ProductCard } from '@/components/ProductCard';
import { SearchBox } from '@/components/SearchBox';
import { SocialRow } from '@/components/SocialIcons';
import { getCollaborations, getFeaturedProducts, getGallery, getSettings } from '@/lib/data';
import { getHighlights, getTestimonials } from '@/lib/settings';

export const revalidate = 60;

const AREAS = [
  { icon: Sparkles, title: 'Belleza', text: 'Maquillaje y fragancias', href: '/tienda?category=belleza' },
  { icon: Flower2, title: 'Cuidado personal', text: 'Rutinas que consienten', href: '/tienda?category=cuidado-personal' },
  { icon: House, title: 'Hogar', text: 'Orden y detalles', href: '/tienda?category=organizacion' },
  { icon: Heart, title: 'Estilo de vida', text: 'Bolsos y accesorios', href: '/tienda?category=accesorios' },
];
const STAT_ICONS = [Users, Star, Gem];

export default async function HomePage() {
  const [settings, featured, gallery, collab] = await Promise.all([getSettings(), getFeaturedProducts(), getGallery(), getCollaborations()]);
  const { site, about } = settings;
  const stats = getHighlights(settings.highlights);
  const testimonials = getTestimonials(settings.testimonials);
  const featuredPhotos = gallery.photos.filter((p) => p.featured).slice(0, 6);
  const homePhotos = featuredPhotos.length ? featuredPhotos : gallery.photos.slice(0, 6);
  const aboutPhoto = about.photo || gallery.photos[0]?.url || '';

  return (
    <>
      {/* Portada */}
      <section className="relative overflow-hidden bg-gradient-to-br from-rosa-100 via-rosa-50 to-champagne-200">
        <LeafSprig className="pointer-events-none absolute -left-8 bottom-10 h-56 w-40 -scale-x-100 text-rosa-300/60" />
        <div className="contenedor relative grid items-center gap-10 pb-24 pt-10 md:grid-cols-2 md:pb-32 md:pt-14">
          <div className="relative z-10 order-2 md:order-1">
            <h1 className="entrada text-[clamp(42px,6.2vw,72px)] leading-[1.05]">
              {site.heroTitle}
              {site.heroScript && <span className="manuscrita mt-1 block text-[1.25em] leading-[1.1]">{site.heroScript}</span>}
            </h1>
            {site.tagline && <p className="entrada-2 mt-5 max-w-md text-[19px] text-tinta-700">{site.tagline}</p>}
            {site.welcomeText && <p className="entrada-2 texto mt-3 text-tinta-700">{site.welcomeText}</p>}
            <div className="entrada-3 mt-8 flex flex-wrap items-center gap-4">
              <Link href="/tienda" className="btn-primario">Ver la tienda <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/sobre-mi" className="group inline-flex items-center gap-3 text-[15px] font-medium text-ciruela-700">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-ciruela-700/40 transition-colors group-hover:bg-white">
                  <Heart className="h-4 w-4" />
                </span>
                Conóceme
              </Link>
            </div>
            <SocialRow social={settings.social} className="entrada-3 -ml-2 mt-6" />
          </div>
          <div className="relative order-1 md:order-2">
            <LeafSprig className="pointer-events-none absolute -right-4 -top-4 z-10 h-44 w-32 text-rosa-400/70" />
            <div className="entrada relative mx-auto aspect-[4/5] w-full max-w-[460px] overflow-hidden rounded-[44px] bg-gradient-to-b from-rosa-200 to-rosa-100 shadow-suave">
              {site.heroImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={site.heroImage} alt={`Fotografía de ${site.brandName}`} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center"><Lotus className="h-24 w-36 text-rosa-400" /></div>
              )}
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-rosa-100/40 via-transparent to-transparent" />
            </div>
          </div>
        </div>
        <Wave className="absolute inset-x-0 bottom-0 h-12 w-full text-rosa-50 md:h-16" />
      </section>

      {/* Lo que comparto */}
      <section className="contenedor py-14 md:py-20">
        <SectionTitle title="Lo que" script="comparto" subtitle="Belleza, hogar y estilo de vida: lo que uso, recomiendo y vendo en mi tienda." />
        <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {AREAS.map(({ icon: Icon, title, text, href }) => (
            <li key={title} className="tarjeta flex flex-col items-center px-4 py-7 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-rosa-100 text-ciruela-600"><Icon className="h-6 w-6" strokeWidth={1.5} /></span>
              <h3 className="mt-4 font-sans text-[17px] font-medium text-ciruela-800">{title}</h3>
              <p className="mt-1 text-[14px] text-tinta-700">{text}</p>
              <Link href={href} className="mt-4 rounded-full bg-rosa-100 px-4 py-1.5 text-[13px] font-medium text-ciruela-700 hover:bg-rosa-200">Ver productos →</Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Sobre mí */}
      {(site.intro || aboutPhoto) && (
        <section className="contenedor pb-14 md:pb-20">
          <div className={`tarjeta grid items-center gap-8 p-5 sm:p-8 ${stats.length ? 'lg:grid-cols-[1fr_1.1fr_0.8fr]' : 'md:grid-cols-2'}`}>
            {aboutPhoto && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={aboutPhoto} alt={`Fotografía de ${site.brandName}`} className="aspect-[4/3] w-full rounded-2xl object-cover" />
            )}
            <div>
              <h2 className="text-[clamp(28px,3.6vw,38px)]">{site.welcomeTitle || 'Sobre mí'}</h2>
              {site.intro && <p className="mt-3 whitespace-pre-line text-tinta-700">{site.intro}</p>}
              <Link href="/sobre-mi" className="btn-primario mt-6 px-5 py-2.5 text-[14px]">Mi historia <ArrowRight className="h-4 w-4" /></Link>
            </div>
            {stats.length > 0 && (
              <ul className="grid gap-5 border-rosa-100 lg:border-l lg:pl-8">
                {stats.map((s, i) => {
                  const Icon = STAT_ICONS[i];
                  return (
                    <li key={s.label} className="flex items-center gap-4">
                      <Icon className="h-7 w-7 shrink-0 text-ciruela-600" strokeWidth={1.5} />
                      <span><span className="block font-serif text-[26px] leading-none text-ciruela-800">{s.value}</span><span className="text-[14px] text-tinta-700">{s.label}</span></span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* Favoritos */}
      <section className="bg-gradient-to-b from-rosa-100/70 to-rosa-50 py-16 md:py-20">
        <div className="contenedor">
          <SectionTitle title="Los favoritos del" script="momento" subtitle="Productos que elegí para ti en belleza, accesorios, cuidado personal y hogar." />
          <SearchBox className="mx-auto mt-8 max-w-md" />
          {featured.length ? (
            <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
              {featured.map((p) => <ProductCard key={p.id} product={p} pricing={settings.commerce} />)}
            </div>
          ) : (
            <p className="mt-10 text-center text-tinta-700">Estoy preparando mi selección. Mientras tanto, <Link href="/tienda" className="text-ciruela-700 underline">explora la tienda</Link>.</p>
          )}
        </div>
      </section>

      {/* Testimonios + Trabajemos juntos */}
      <section className="contenedor py-16 md:py-20">
        <div className={`grid gap-6 ${testimonials.length ? 'lg:grid-cols-[1.2fr_1fr]' : ''}`}>
          {testimonials.length > 0 && (
            <div>
              <SectionTitle title="Lo que" script="dicen" align="left" />
              <ul className="mt-6 grid gap-4">
                {testimonials.map((t) => (
                  <li key={t.name} className="tarjeta flex gap-4 p-5">
                    {t.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.photo} alt="" className="h-14 w-14 shrink-0 rounded-full object-cover" />
                    ) : (
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-rosa-100 text-ciruela-600"><Quote className="h-5 w-5" /></span>
                    )}
                    <figure>
                      <blockquote className="text-[15px] text-tinta-800">“{t.text}”</blockquote>
                      <figcaption className="mt-2 text-[14px] font-medium text-ciruela-700">{t.name}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="relative overflow-hidden rounded-3xl bg-ciruela-700 p-8 text-white shadow-suave sm:p-10">
            <FaceLine className="pointer-events-none absolute -bottom-8 -right-6 h-64 w-52 text-rosa-200/25" />
            <div className="relative max-w-sm">
              <h2 className="text-[clamp(30px,4vw,40px)] text-white">Trabajemos <span className="manuscrita text-[1.2em] text-rosa-200">juntos</span></h2>
              <p className="mt-3 text-rosa-100">{settings.collab.intro || 'Creo contenido para marcas que encajan con mi estilo de vida y con lo que comparto en redes.'}</p>
              {collab.services.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {collab.services.slice(0, 5).map((s) => <li key={s.id} className="rounded-full border border-white/25 px-3 py-1 text-[13px] text-rosa-100">{s.title}</li>)}
                </ul>
              )}
              <Link href="/colaboraciones" className="btn mt-7 bg-white text-ciruela-700 hover:bg-rosa-50">Proponer una colaboración <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Galería */}
      {homePhotos.length > 0 && (
        <section className="contenedor pb-16 md:pb-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <SectionTitle title="Mi" script="galería" align="left" />
            <Link href="/galeria" className="text-[15px] font-medium text-ciruela-700 hover:underline">Ver todas las fotos →</Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {homePhotos.map((p) => (
              <li key={p.id} className="overflow-hidden rounded-3xl bg-rosa-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={p.alt || p.caption || `Fotografía de ${site.brandName}`} loading="lazy" className="aspect-[4/5] w-full object-cover" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Contacto */}
      <section className="-mb-24 bg-gradient-to-br from-rosa-100 to-champagne-200 py-16 md:py-20">
        <div className="contenedor grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <div>
            <SectionTitle title="Escríbeme" align="left" subtitle="Dudas sobre un pedido, una idea o simplemente saludar. Te respondo personalmente." />
            <SocialRow social={settings.social} className="-ml-2 mt-5" />
          </div>
          <div className="tarjeta p-6 sm:p-8"><ContactForm /></div>
        </div>
      </section>
    </>
  );
}
