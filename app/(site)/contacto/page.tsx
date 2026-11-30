import type { Metadata } from 'next';
import { ContactForm } from '@/components/Forms';
import { PageHero } from '@/components/PageHero';
import { Icon, SocialRow } from '@/components/SocialIcons';
import { getSettings } from '@/lib/data';
import { whatsappLink } from '@/lib/format';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Contacto' };

export default async function ContactPage() {
  const settings = await getSettings();
  const wa = whatsappLink(settings.social.whatsapp, 'Hola Ericka, te escribo desde tu página.');
  return (
    <>
    <PageHero title="Hablemos" script="pronto" subtitle="Escríbeme por este formulario o por WhatsApp." />
    <div className="contenedor grid gap-12 pt-12 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
      <div>
        <h2 className="text-[30px]">Contacto</h2>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn mt-6 bg-[#25D366] text-white hover:bg-[#1fb658]">
            <Icon name="whatsapp" /> Escribir por WhatsApp
          </a>
        )}
        {settings.social.email && (
          <p className="mt-6 text-tinta-700">Correo: <a className="text-rosa-700 underline" href={`mailto:${settings.social.email}`}>{settings.social.email}</a></p>
        )}
        <SocialRow social={settings.social} className="-ml-2 mt-6" />
      </div>
      <div className="tarjeta p-6 sm:p-8"><ContactForm /></div>
    </div>
    </>
  );
}
