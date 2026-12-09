'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, Heart, ShoppingBag, X } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { useWishlist } from '@/lib/wishlist';
import type { SiteSettings } from '@/lib/settings';
import { Lotus } from './Decor';
import { SocialRow } from './SocialIcons';

const NAV = [
  { href: '/', label: 'Inicio' },
  { href: '/sobre-mi', label: 'Sobre mí' },
  { href: '/galeria', label: 'Galería' },
  { href: '/colaboraciones', label: 'Colaboraciones' },
  { href: '/tienda', label: 'Tienda' },
  { href: '/foreverfan', label: 'Forever Fan' },
  { href: '/contacto', label: 'Contacto' },
];

export function Logo({ brandName, subtitle, light = false }: { brandName: string; subtitle?: string; light?: boolean }) {
  return (
    <span className="flex flex-col items-center leading-none">
      <Lotus className={`h-6 w-9 ${light ? 'text-rosa-200' : 'text-rosa-500'}`} />
      <span className={`mt-0.5 font-serif text-[24px] ${light ? 'text-white' : 'text-ciruela-800'}`}>{brandName}</span>
      {subtitle && <span className={`mt-1 whitespace-nowrap text-[9px] uppercase tracking-[0.08em] sm:tracking-[0.18em] ${light ? 'text-rosa-200' : 'text-rosa-600'}`}>{subtitle}</span>}
    </span>
  );
}

export function Header({ brandName, subtitle, social }: { brandName: string; subtitle: string; social: SiteSettings['social'] }) {
  const pathname = usePathname();
  const { count, ready, lastAdded } = useCart();
  const { items: wishItems, ready: wishReady } = useWishlist();
  const wishes = wishItems.length;
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-rosa-100 bg-white/90 backdrop-blur">
      <div className="contenedor flex h-[76px] items-center justify-between gap-4">
        <Link href="/" aria-label={`${brandName}, inicio`}>
          <Logo brandName={brandName} subtitle={subtitle} />
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-[15px]">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={isActive(n.href) ? 'page' : undefined}
                  className={`border-b-2 py-1 transition-colors ${isActive(n.href) ? 'border-rosa-500 text-ciruela-700' : 'border-transparent text-tinta-700 hover:text-ciruela-600'}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/lista-de-deseos" className="relative grid h-11 w-11 place-items-center rounded-full text-ciruela-700 hover:bg-rosa-50" aria-label={`Lista de deseos, ${wishes} productos`}>
            <Heart className="h-[22px] w-[22px]" strokeWidth={1.5} />
            {wishReady && wishes > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-ciruela-600 px-1 text-[11px] font-semibold text-white">{wishes}</span>
            )}
          </Link>
          <Link href="/carrito" className="relative grid h-11 w-11 place-items-center rounded-full text-ciruela-700 hover:bg-rosa-50" aria-label={`Carrito de compras, ${count} productos`}>
            <ShoppingBag className="h-[22px] w-[22px]" strokeWidth={1.5} />
            {ready && count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rosa-500 px-1 text-[11px] font-semibold text-white">{count}</span>
            )}
          </Link>
          <Link href="/tienda" className="btn-primario hidden px-5 py-2.5 text-[14px] sm:inline-flex">Ir a la tienda →</Link>
          <button type="button" className="grid h-11 w-11 place-items-center rounded-full text-ciruela-700 hover:bg-rosa-50 lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="menu-movil" aria-label={open ? 'Cerrar menú' : 'Abrir menú'}>
            {open ? <X className="h-6 w-6" strokeWidth={1.5} /> : <Menu className="h-6 w-6" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="menu-movil" aria-label="Principal" className="border-t border-rosa-100 bg-white lg:hidden">
          <ul className="contenedor flex flex-col py-3">
            {NAV.concat({ href: '/carrito', label: 'Carrito de compras' }).map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={`block py-3 font-serif text-[22px] ${isActive(n.href) ? 'text-rosa-600' : 'text-ciruela-800'}`}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <SocialRow social={social} className="contenedor pb-4" />
        </nav>
      )}

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[84px] z-50 flex justify-center px-4">
        {lastAdded && (
          <p className="entrada rounded-full bg-ciruela-700 px-5 py-2.5 text-[15px] text-white shadow-suave">
            Agregaste «{lastAdded}» al carrito
          </p>
        )}
      </div>
    </header>
  );
}
