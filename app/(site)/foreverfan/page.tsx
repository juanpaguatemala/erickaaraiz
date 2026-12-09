import type { Metadata } from 'next';
import { getImageProps } from 'next/image';
import Link from 'next/link';
import { Beacon } from '@/components/foreverfan/Beacon';
import { CommunityForm } from '@/components/foreverfan/CommunityForm';
import { Countdown } from '@/components/foreverfan/Countdown';
import { MemoryForm } from '@/components/foreverfan/MemoryForm';
import { AlertList, ComingSoon, CuriosityCarousel, MemoryGallery, MexicoBlock, PostCards, PrizeTeaser, SectionHead } from '@/components/foreverfan/Sections';
import { Wave } from '@/components/Decor';
import { ProductCard } from '@/components/ProductCard';
import { getProductsByIds, getSettings } from '@/lib/data';
import { FF_DISCLAIMER, sectionOrder, zonedToISO, type FFSectionId } from '@/lib/foreverfan';
import { getApprovedMemories, getFFPosts, getFFSettings } from '@/lib/foreverfan-data';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Forever Fan by Soy Ericka — The Experience',
  description: 'Hay pasiones que nunca pasan de moda. Música, nostalgia, amistad y sueños por cumplir: noticias, consejos, recuerdos y comunidad rumbo a México 2027.',
  alternates: { canonical: '/foreverfan' },
  openGraph: {
    title: 'Forever Fan by Soy Ericka — The Experience',
    description: 'Hay pasiones que nunca pasan de moda. Acompáñame a vivir esta aventura.',
    images: [{ url: '/foreverfan/og.jpg', width: 1200, height: 675 }],
    type: 'website',
  },
};

export default async function ForeverFanPage() {
  const s = await getFFSettings();
  if (s.enabled === 'no') {
    return (
      <div className="contenedor max-w-2xl py-24 text-center">
        <h1 className="text-[40px]">Forever Fan</h1>
        <p className="mt-4 text-tinta-700">Estamos preparando algo muy especial. Vuelve pronto.</p>
      </div>
    );
  }
  const order = sectionOrder(s);
  const [alerts, tips, curiosities, stories, memories] = await Promise.all([
    order.includes('alertas') ? getFFPosts('alerta', 8) : [],
    order.includes('tips') ? getFFPosts('tip', 9) : [],
    order.includes('curiosidades') ? getFFPosts('curiosidad', 12) : [],
    order.includes('historias') ? getFFPosts('historia', 6) : [],
    order.includes('recuerdos') ? getApprovedMemories(18) : [],
  ]);
  const essentialIds = s.essentials.split(',').filter(Boolean);
  const [essentials, siteSettings] = order.includes('essentials') && essentialIds.length
    ? await Promise.all([getProductsByIds(essentialIds), getSettings()])
    : [[], null];
  const targetISO = zonedToISO(s.eventDate, s.eventTime, s.eventTz);
  const dateLabel = new Intl.DateTimeFormat('es-GT', { timeZone: s.eventTz, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(targetISO));

  const sections: Record<FFSectionId, React.ReactNode> = {
    mexico: (
      <section aria-labelledby="ff-mexico" className="contenedor">
        <MexicoBlock dateLabel={dateLabel} city={s.eventCity} venue={s.eventVenue}>
          <Countdown targetISO={targetISO} />
        </MexicoBlock>
      </section>
    ),
    alertas: (
      <section aria-labelledby="ff-alertas" className="contenedor">
        <SectionHead id="ff-alertas" name="Fan Alert" script="noticias y alertas" lead="Preventas, fechas, cambios y avisos importantes, en cuanto se anuncian." />
        <AlertList posts={alerts} />
      </section>
    ),
    tips: (
      <section aria-labelledby="ff-tips" className="contenedor">
        <SectionHead id="ff-tips" name="Fan Tips" script="consejos para fans" lead="Lo que conviene saber antes de comprar, viajar y disfrutar el concierto." />
        <PostCards posts={tips} empty={{ title: 'Consejos en camino', text: 'Muy pronto publicaremos guías prácticas para fans.' }} />
      </section>
    ),
    curiosidades: (
      <section aria-labelledby="ff-curiosidades" className="contenedor">
        <SectionHead id="ff-curiosidades" name="Fan Curiosities" script="¿sabías que…?" />
        <CuriosityCarousel posts={curiosities} />
      </section>
    ),
    recuerdos: (
      <section aria-labelledby="ff-recuerdos" className="contenedor">
        <SectionHead id="ff-recuerdos" name="Fan Memories" script="nuestros recuerdos" lead="Todas tenemos una historia. ¡Queremos conocer la tuya!" />
        <MemoryGallery memories={memories} />
        <div className="mx-auto max-w-3xl"><MemoryForm /></div>
      </section>
    ),
    eventos: (
      <section aria-labelledby="ff-eventos" className="contenedor">
        <SectionHead id="ff-eventos" name="Fan Nights" script="eventos" />
        <ComingSoon title="Karaokes, tributos y noches de nostalgia" text="Estamos preparando experiencias inolvidables. Muy pronto conocerás nuestras próximas actividades." />
      </section>
    ),
    viajes: (
      <section aria-labelledby="ff-viajes" className="contenedor">
        <SectionHead id="ff-viajes" name="Fan Trips" script="Descubramos México juntos" />
        <ComingSoon title="Guías para viajar a Ciudad de México" text="Vuelos, hospedaje, traslados, documentos y recomendaciones para vivir el viaje con tranquilidad. Si te interesa viajar, márcalo al unirte a la comunidad." />
      </section>
    ),
    historias: (
      <section aria-labelledby="ff-historias" className="contenedor">
        <SectionHead id="ff-historias" name="Fan Stories" script="historias y experiencias" />
        <PostCards posts={stories} empty={{ title: 'Historias que nos unen', text: 'Entrevistas, anécdotas y los preparativos rumbo a México, muy pronto.' }} />
      </section>
    ),
    comunidad: (
      <section id="comunidad" aria-labelledby="ff-comunidad" className="contenedor scroll-mt-24">
        <SectionHead id="ff-comunidad" name="Fan Community" script="Una pasión que nos une" lead="Forma parte de una comunidad que comparte tu amor por la música, los recuerdos y las experiencias inolvidables." />
        <div className="mx-auto max-w-3xl"><CommunityForm /></div>
      </section>
    ),
    essentials: (
      <section aria-labelledby="ff-essentials" className="contenedor">
        <SectionHead id="ff-essentials" name="Fan Essentials" script="prepárate para la experiencia" />
        {essentials.length && siteSettings ? (
          <>
            <p className="mx-auto -mt-4 mb-10 max-w-2xl text-center text-[18px] text-tinta-700">Lo que no puede faltar para el concierto, seleccionado de Ericka Shop.</p>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
              {essentials.map((p) => <ProductCard key={p.id} product={p} pricing={siteSettings.commerce} />)}
            </div>
            <div className="mt-10 text-center"><Link href="/tienda" className="btn-suave">Ver toda la tienda</Link></div>
          </>
        ) : (
          <div className="text-center">
            <ComingSoon title="Lo que no puede faltar" text="Maquillaje, accesorios y artículos de viaje seleccionados de Ericka Shop para el concierto." />
            <Link href="/tienda" className="btn-primario mt-8">Descubre Ericka Shop</Link>
          </div>
        )}
      </section>
    ),
    premio: s.prizeMode === 'oculto' ? null : (
      <section aria-labelledby="ff-premio" className="contenedor">
        <PrizeTeaser />
      </section>
    ),
  };

  // El gran premio siempre cierra la página, antes del pie.
  const body = order.filter((id) => id !== 'premio');

  return (
    <div className="bg-gradient-to-b from-rosa-50 via-white to-rosa-50">
      <Beacon metric="visita:portal" />
      <header className="relative">
        <h1 className="sr-only">Forever Fan by Soy Ericka — The Experience</h1>
        <HeroPicture desktop={s.heroImage} mobile={s.heroImageMobile} />
        <div className="contenedor -mt-2 pb-6 pt-8 text-center sm:pt-10">
          <p className="font-serif text-[clamp(28px,4.4vw,48px)] leading-tight text-ciruela-800">{s.tagline}</p>
          <p className="mx-auto mt-4 max-w-2xl text-[18px] text-tinta-700 sm:text-[20px]">{s.intro}</p>
          <a href="#comunidad" className="btn-primario mt-8 px-8 py-3.5 text-[17px]">Únete a la experiencia</a>
        </div>
        <Wave className="block h-10 w-full text-white" />
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-24 py-16 sm:gap-28">
        {body.map((id) => <div key={id} className="min-w-0">{sections[id]}</div>)}
        {order.includes('premio') && sections.premio}
      </div>

      <footer className="contenedor pb-12 text-center text-[14px] text-tinta-700">
        <p className="mx-auto max-w-3xl">{FF_DISCLAIMER}</p>
        <p className="mt-3 flex flex-wrap justify-center gap-4">
          <Link href="/foreverfan/privacidad" className="underline underline-offset-4 hover:text-rosa-700">Política de privacidad</Link>
          <Link href="/foreverfan/terminos" className="underline underline-offset-4 hover:text-rosa-700">Términos y autorización de publicación</Link>
          <Link href="/contacto" className="underline underline-offset-4 hover:text-rosa-700">Marcas interesadas en colaborar</Link>
        </p>
      </footer>
    </div>
  );
}

const HERO_ALT = 'Ericka sonriendo con su camiseta de concierto, junto al logotipo Forever Fan by Soy Ericka, The Experience';

/** Portada completa: en celular usa la versión vertical si existe; en pantallas grandes, la horizontal. */
function HeroPicture({ desktop, mobile }: { desktop: string; mobile: string }) {
  const {
    props: { srcSet: desktopSet, ...img },
  } = getImageProps({ src: desktop, alt: HERO_ALT, width: 1672, height: 941, quality: 92, preload: true, sizes: '(min-width: 1672px) 1672px, 100vw' });
  const mobileSet = mobile ? getImageProps({ src: mobile, alt: HERO_ALT, width: 1080, height: 1350, quality: 92, sizes: '100vw' }).props.srcSet : null;
  return (
    <picture className="block">
      {mobileSet && <source media="(max-width: 639px)" srcSet={mobileSet} />}
      <source media={mobileSet ? '(min-width: 640px)' : 'all'} srcSet={desktopSet} />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img {...img} className="mx-auto h-auto w-full max-w-[1672px]" />
    </picture>
  );
}
