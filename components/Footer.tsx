import Link from 'next/link';
import type { SiteSettings } from '@/lib/settings';
import { Logo } from './Header';
import { socialLinks, Icon } from './SocialIcons';

export function Footer({ settings }: { settings: SiteSettings }) {
  const links = socialLinks(settings.social);
  return (
    <footer className="mt-24 bg-ciruela-700 text-rosa-100">
      <div className="contenedor grid items-center gap-10 py-12 md:grid-cols-[auto_1fr_auto]">
        <div className="md:border-r md:border-white/15 md:pr-10">
          <Logo brandName={settings.site.brandName} subtitle={settings.site.logoSubtitle} light />
        </div>
        <nav aria-label="Pie de página">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px]">
            <li><Link className="hover:text-white" href="/">Inicio</Link></li>
            <li><Link className="hover:text-white" href="/sobre-mi">Sobre mí</Link></li>
            <li><Link className="hover:text-white" href="/galeria">Galería</Link></li>
            <li><Link className="hover:text-white" href="/colaboraciones">Colaboraciones</Link></li>
            <li><Link className="hover:text-white" href="/tienda">Tienda</Link></li>
            <li><Link className="hover:text-white" href="/preloved">Pre-Loved</Link></li>
            <li><Link className="hover:text-white" href="/contacto">Contacto</Link></li>
            <li><Link className="text-rosa-200/80 hover:text-white" href="/admin" rel="nofollow">Panel</Link></li>
          </ul>
        </nav>
        {links.length > 0 && (
          <ul className="flex justify-center gap-2">
            {links.map((l) => (
              <li key={l.key}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10">
                  <Icon name={l.key} className="h-[18px] w-[18px]" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="border-t border-white/10 py-5 text-center text-[13px] text-rosa-200/80">
        <nav aria-label="Políticas" className="mb-2 flex justify-center gap-5">
          <Link href="/politicas/garantia" className="hover:text-white">Políticas de garantía</Link>
          <Link href="/politicas/envios" className="hover:text-white">Políticas de entrega</Link>
        </nav>
        © {new Date().getFullYear()} {settings.site.brandName}. Precios en quetzales, envíos a toda Guatemala, pago con tarjeta o transferencia.
      </div>
    </footer>
  );
}
