import Link from 'next/link';
import { ArchPortrait } from '@/components/Arch';
import { ContactForm } from '@/components/Forms';
import { ProductCard } from '@/components/ProductCard';
import { SearchBox } from '@/components/SearchBox';
import { SocialRow } from '@/components/SocialIcons';
import { getCollaborations, getFeaturedProducts, getGallery, getSettings } from '@/lib/data';

export const revalidate = 60;

export default async function HomePage() {
  const [settings, featured, gallery, collab] = await Promise.all([getSettings(), getFeaturedProducts(), getGallery(), getCollaborations()]);
  const { site } = settings;
  const featuredPhotos = gallery.photos.filter((p) => p.featured).slice(0, 6);
  const homePhotos = featuredPhotos.length ? featuredPhotos : gallery.photos.slice(0, 6);

  return (
    <>
      {/* Portada */}
      <section className="overflow-hidden">
        <div className="contenedor grid items-center gap-12 pb-16 pt-10 md:grid-cols-[1.1fr_0.9fr] md:gap-16 md:pb-24 md:pt-16">
          <div className="order-2 md:order-1">
            <h1 className="entrada font-serif text-[clamp(64px,12vw,148px)] font-normal italic leading-[0.9] tracking-[-0.03em] text-tinta-900">
              {site.brandName}
            </h1>
            <div className="entrada-2 mt-6 h-px w-24 bg-oro-400" />
            <p className="entrada-2 mt-6 max-w-md font-serif text-[clamp(22px,2.6vw,28px)] leading-snug text-rosa-700">{site.tagline}</p>
            {site.welcomeText && <p className="entrada-3 texto mt-5 text-tinta-700">{site.welcomeText}</p>}
            <div className="entrada-3 mt-8 flex flex-wrap items-center gap-3">
              <Link href="/sobre-mi" className="btn-primario">Conóceme</Link>
              <Link href="/tienda" className="btn-suave">Ver la tienda</Link>
            </div>
            <SocialRow social={settings.social} className="entrada-3 -ml-2 mt-6" />
          </div>
          <div className="order-1 mx-auto w-full max-w-[330px] md:order-2 md:max-w-[420px]">
            <ArchPortrait src={site.heroImage} alt={`Fotografía de ${site.brandName}`} className="entrada" />
          </div>
        </div>
      </section>

      {/* Presentación */}
      {site.intro && (
        <section className="contenedor py-14 md:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-[clamp(32px,4.5vw,46px)]">{site.welcomeTitle}</h2>
            <p className="mt-5 whitespace-pre-line text-[18px] text-tinta-700">{site.intro}</p>
            <Link href="/sobre-mi" className="mt-6 inline-block border-b border-oro-400 pb-0.5 text-rosa-700 hover:text-rosa-600">Leer mi historia</Link>
          </div>
        </section>
      )}

      {/* Favoritos + buscador */}
      <section className="bg-rosa-50 py-16 md:py-24">
        <div className="contenedor">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="text-[clamp(34px,5vw,52px)]">Los favoritos del momento</h2>
              <p className="mt-3 max-w-lg text-tinta-700">Productos que elegí para ti en belleza, accesorios, cuidado personal y hogar.</p>
            </div>
            <SearchBox className="w-full md:max-w-sm" />
          </div>
          {featured.length ? (
            <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
              {featured.map((p) => <ProductCard key={p.id} product={p} pricing={settings.commerce} />)}
            </div>
          ) : (
            <p className="mt-10 text-tinta-700">Estoy preparando mi selección. Mientras tanto, <Link href="/tienda" className="text-rosa-700 underline">explora la tienda</Link>.</p>
          )}
        </div>
      </section>

      {/* Trabajemos juntos */}
      <section className="contenedor py-16 md:py-24">
        <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
          <div>
            <h2 className="text-[clamp(34px,5vw,52px)]">Trabajemos juntos</h2>
            <p className="mt-4 texto text-tinta-700">{settings.collab.intro || 'Creo contenido para marcas que encajan con mi estilo de vida y con lo que comparto en redes.'}</p>
            <Link href="/colaboraciones" className="btn-primario mt-7">Proponer una colaboración</Link>
          </div>
          {collab.services.length > 0 && (
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {collab.services.map((s) => (
                <li key={s.id} className="border-b border-beige-200 py-3.5 font-serif text-[20px] text-tinta-900">{s.title}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Galería */}
      {homePhotos.length > 0 && (
        <section className="contenedor pb-16 md:pb-24">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="text-[clamp(34px,5vw,52px)]">Galería</h2>
            <Link href="/galeria" className="border-b border-oro-400 pb-0.5 text-rosa-700">Ver todas las fotos</Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {homePhotos.map((p) => (
              <li key={p.id} className="overflow-hidden rounded-2xl bg-beige-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={p.alt || p.caption || `Fotografía de ${site.brandName}`} loading="lazy" className="aspect-[4/5] w-full object-cover" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Contacto */}
      <section className="-mb-24 bg-beige-50 py-16 md:py-24">
        <div className="contenedor grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <div>
            <h2 className="text-[clamp(34px,5vw,52px)]">Escríbeme</h2>
            <p className="mt-4 text-tinta-700">Dudas sobre un pedido, una idea o simplemente saludar. Te respondo personalmente.</p>
            <SocialRow social={settings.social} className="-ml-2 mt-5" />
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
