import type { Metadata } from 'next';
import { Download, ExternalLink, Play } from 'lucide-react';
import { BrandForm } from '@/components/Forms';
import { getCollaborations, getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Trabajemos juntos', description: 'Colaboraciones con marcas: reels, historias, contenido UGC, reseñas y más.' };

export default async function CollabPage() {
  const [settings, { services, portfolio }] = await Promise.all([getSettings(), getCollaborations()]);
  return (
    <div className="pt-10 md:pt-16">
      <section className="contenedor grid gap-10 md:grid-cols-[1fr_1fr] md:gap-16">
        <div>
          <h1 className="text-[clamp(44px,7vw,80px)] italic">Trabajemos juntos</h1>
          <div className="mt-6 h-px w-24 bg-oro-400" />
          <p className="texto mt-6 text-[18px] text-tinta-700">
            {settings.collab.intro || 'Si tu marca encaja con la belleza, el hogar y el estilo de vida que comparto, me encantará conocer tu propuesta.'}
          </p>
          {settings.mediakit.url && (
            <a href={settings.mediakit.url} target="_blank" rel="noopener noreferrer" className="btn-suave mt-8">
              <Download className="h-4 w-4" /> Descargar Media Kit
            </a>
          )}
          {settings.mediakit.note && <p className="mt-3 text-[14px] text-tinta-700/80">{settings.mediakit.note}</p>}
        </div>
        {services.length > 0 && (
          <div>
            <h2 className="text-[26px]">Lo que puedo crear para tu marca</h2>
            <ul className="mt-5">
              {services.map((s) => (
                <li key={s.id} className="border-b border-beige-200 py-4">
                  <p className="font-serif text-[21px] text-tinta-900">{s.title}</p>
                  {s.description && <p className="mt-1 text-[15px] text-tinta-700">{s.description}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {portfolio.length > 0 && (
        <section className="mt-20 bg-rosa-50 py-16 md:py-20">
          <div className="contenedor">
            <h2 className="text-[clamp(32px,4.5vw,46px)]">Marcas con las que he trabajado</h2>
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {portfolio.map((item) => (
                <li key={item.id} className="flex flex-col">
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
          <h2 className="text-[clamp(32px,4.5vw,46px)]">Cuéntame de tu campaña</h2>
          <p className="mt-4 text-tinta-700">Respondo cada propuesta con disponibilidad, formatos y tarifas.</p>
        </div>
        <BrandForm services={services.map((s) => s.title)} />
      </section>
    </div>
  );
}
