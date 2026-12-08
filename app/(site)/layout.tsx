import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { ImageGuard } from '@/components/ImageGuard';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';
import { getSettings } from '@/lib/data';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <ImageGuard />
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        Saltar al contenido
      </a>
      <Header brandName={settings.site.brandName} subtitle={settings.site.logoSubtitle} social={settings.social} />
      <main id="contenido">{children}</main>
      <Footer settings={settings} />
      <WhatsAppFloat number={settings.social.whatsapp} />
    </>
  );
}
