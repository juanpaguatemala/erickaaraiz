import type { Metadata } from 'next';
import { ArchPortrait } from '@/components/Arch';
import { PageHero } from '@/components/PageHero';
import { SocialRow } from '@/components/SocialIcons';
import { getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Sobre mí' };

export default async function AboutPage() {
  const settings = await getSettings();
  const a = settings.about;
  const blocks = [
    { title: 'Mi historia', text: a.history },
    { title: 'Lo que me interesa', text: a.interests },
    { title: 'Belleza y cuidado personal', text: a.beauty },
    { title: 'Hogar y estilo de vida', text: a.home },
    { title: 'Lo que creo', text: a.philosophy },
  ].filter((b) => b.text.trim());

  return (
    <>
    <PageHero title="Sobre" script="mí" subtitle={settings.site.tagline} />
    <div className="contenedor pt-12 md:pt-16">
      <section className="grid items-start gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-20">
        <div className="mx-auto w-full max-w-[340px] md:sticky md:top-28">
          <ArchPortrait src={a.photo || settings.site.heroImage} alt={`Fotografía de ${settings.site.brandName}`} />
          <SocialRow social={settings.social} className="mt-8 justify-center" />
        </div>
        <div>
          {a.bio ? (
            <p className="texto whitespace-pre-line font-serif text-[22px] leading-relaxed text-ciruela-800">{a.bio}</p>
          ) : (
            <p className="text-tinta-700">Muy pronto te contaré más sobre mí.</p>
          )}
          {blocks.map((b) => (
            <section key={b.title} className="tarjeta mt-8 p-6 sm:p-8">
              <h2 className="text-[28px]">{b.title}</h2>
              <p className="texto mt-4 whitespace-pre-line text-tinta-700">{b.text}</p>
            </section>
          ))}
        </div>
      </section>
    </div>
    </>
  );
}
