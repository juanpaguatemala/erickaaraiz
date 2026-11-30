import Link from 'next/link';
import type { SiteSettings } from '@/lib/settings';
import { SocialRow } from './SocialIcons';

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="mt-24 border-t border-beige-100 bg-beige-50">
      <div className="contenedor grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-serif text-[30px] italic text-tinta-900">{settings.site.brandName}</p>
          <p className="mt-2 max-w-sm text-tinta-700">{settings.site.tagline}</p>
          <SocialRow social={settings.social} className="-ml-2 mt-4" />
        </div>
        <nav aria-label="Pie de página">
          <ul className="space-y-2 text-[15px]">
            <li><Link className="hover:text-rosa-700" href="/sobre-mi">Sobre mí</Link></li>
            <li><Link className="hover:text-rosa-700" href="/galeria">Galería</Link></li>
            <li><Link className="hover:text-rosa-700" href="/colaboraciones">Trabajemos juntos</Link></li>
            <li><Link className="hover:text-rosa-700" href="/tienda">Tienda</Link></li>
            <li><Link className="hover:text-rosa-700" href="/contacto">Contacto</Link></li>
          </ul>
        </nav>
        <div className="text-[15px] text-tinta-700">
          <p>Precios en quetzales (GTQ).</p>
          <p className="mt-1">Envíos a toda Guatemala.</p>
          <p className="mt-1">Pagos seguros con Recurrente.</p>
        </div>
      </div>
      <div className="border-t border-beige-100 py-5 text-center text-[13px] text-tinta-700/70">
        © {new Date().getFullYear()} {settings.site.brandName}
      </div>
    </footer>
  );
}
