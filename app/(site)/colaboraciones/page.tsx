import type { Metadata } from 'next';
import { Download, ExternalLink, Play, Sparkles } from 'lucide-react';
import { BrandForm } from '@/components/Forms';
import { PageHero, SectionTitle } from '@/components/PageHero';
import { getCollaborations, getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Trabajemos juntos', description: 'Colaboraciones con marcas: reels, historias, contenido UGC, reseñas y más.' };

export default async function CollabPage() {
  const [settings, { services, portfolio }] = await Promise.all([getSettings(), getCollaborations()]);
  return (
    <div>
      <PageHero
        title="Trabajemos"
        script="juntos"
        subtitle={settings.collab.intro || 'Si tu marca encaja con la belleza, el hogar y el estilo de vida que comparto, me encantará conocer tu propuesta.'}
      />
      <section className="contenedor pt-12">
        {services.length > 0 && (
          <>
            <SectionTitle title="Lo que puedo crear para" script="tu marca" />
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <li key={s.id} className="tarjeta flex items-start gap-4 p-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-rosa-100 text-ciruela-600"><Sparkles className="h-5 w-5" strokeWidth={1.5} /></span>
                  <span>
                    <span className="block font-medium text-ciruela-800">{s.title}</span>
                    {s.description && <span className="mt-0.5 block text-[14px] text-tinta-700">{s.description}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        {settings.mediakit.url && (
          <div className="mt-10 flex flex-col items-center gap-2 text-center">
            <a href={settings.mediakit.url} target="_blank" rel="noopener noreferrer" className="btn-primario">
              <Download className="h-4 w-4" /> Descargar Media Kit
            </a>
            {settings.mediakit.note && <p className="text-[14px] text-tinta-700/80">{settings.mediakit.note}</p>}
          </div>
        )}
      </section>

      {portfolio.length > 0 && (
        <section className="mt-16 bg-gradient-to-b from-rosa-100/70 to-rosa-50 py-16 md:py-20">
          <div className="contenedor">
            <SectionTitle title="Marcas con las que he" script="trabajado" />
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {portfolio.map((item) => (
                <li key={item.id} className="tarjeta flex flex-col p-4">
                  {item.media_url && item.media_type === 'image' && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.media_url} alt={`Colaboración con ${item.brand_name}`} loading="lazy" className="aspect-[4/5] w-full rounded-2xl object-cover" />
                  )}
                  {item.media_url && item.media_type === 'video' && (
                    <video src={item.media_url} controls preload="metadata" className="aspect-[4/5] w-full rounded-2xl bg-tinta-900 object-cover" />
                  )}
                  <div className="mt-4 flex items-center gap-3">
                    {item.logo_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.logo_url} alt="" className="h-10 w-10 rounded-full bg-white object-contain p-1" />
                    )}
                    <p className="font-serif text-[21px] text-tinta-900">{item.brand_name}</p>
                  </div>
                  {item.description && <p className="mt-2 text-[15px] text-tinta-700">{item.description}</p>}
                  {item.link_url && (
                    <a href={item.link_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[15px] text-rosa-700 hover:underline">
                      {item.media_type === 'video' ? <Play className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}
                      Ver publicación
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section id="propuesta" className="contenedor mt-20 grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <div>
          <SectionTitle title="Cuéntame de tu" script="campaña" align="left" subtitle="Respondo cada propuesta con disponibilidad, formatos y tarifas." />
        </div>
        <div className="tarjeta p-6 sm:p-8"><BrandForm services={services.map((s) => s.title)} /></div>
      </section>
    </div>
  );
}
