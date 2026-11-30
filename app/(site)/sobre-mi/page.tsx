import type { Metadata } from 'next';
import { ArchPortrait } from '@/components/Arch';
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
    <div className="contenedor pt-10 md:pt-16">
      <section className="grid items-start gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-20">
        <div className="mx-auto w-full max-w-[340px] md:sticky md:top-28">
          <ArchPortrait src={a.photo || settings.site.heroImage} alt={`Fotografía de ${settings.site.brandName}`} />
          <SocialRow social={settings.social} className="mt-8 justify-center" />
        </div>
        <div>
          <h1 className="text-[clamp(44px,7vw,80px)] italic">Sobre mí</h1>
          <div className="mt-6 h-px w-24 bg-oro-400" />
          {a.bio ? (
            <p className="texto mt-8 whitespace-pre-line font-serif text-[22px] leading-relaxed text-tinta-800">{a.bio}</p>
          ) : (
            <p className="mt-8 text-tinta-700">Muy pronto te contaré más sobre mí.</p>
          )}
          {blocks.map((b) => (
            <section key={b.title} className="mt-14">
              <h2 className="text-[30px]">{b.title}</h2>
              <p className="texto mt-4 whitespace-pre-line text-tinta-700">{b.text}</p>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
