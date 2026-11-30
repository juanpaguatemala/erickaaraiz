'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useCart } from '@/lib/cart';
import type { SiteSettings } from '@/lib/settings';
import { SocialRow } from './SocialIcons';

const NAV = [
  { href: '/', label: 'Inicio' },
  { href: '/sobre-mi', label: 'Sobre mí' },
  { href: '/galeria', label: 'Galería' },
  { href: '/colaboraciones', label: 'Colaboraciones' },
  { href: '/tienda', label: 'Tienda' },
  { href: '/contacto', label: 'Contacto' },
];

export function Header({ brandName, social }: { brandName: string; social: SiteSettings['social'] }) {
  const pathname = usePathname();
  const { count, ready, lastAdded } = useCart();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-beige-100 bg-white/90 backdrop-blur">
      <div className="contenedor flex h-[68px] items-center justify-between gap-4">
        <Link href="/" className="font-serif text-[28px] italic leading-none text-tinta-900">
          {brandName}
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-[15px]">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={isActive(n.href) ? 'page' : undefined}
                  className={`border-b py-1 transition-colors ${isActive(n.href) ? 'border-oro-400 text-tinta-900' : 'border-transparent text-tinta-700 hover:text-rosa-700'}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <SocialRow social={social} className="hidden xl:flex" size="h-[18px] w-[18px]" />
          <Link href="/carrito" className="relative grid h-11 w-11 place-items-center rounded-full text-tinta-800 hover:bg-rosa-50" aria-label={`Carrito de compras, ${count} productos`}>
            <ShoppingBag className="h-[22px] w-[22px]" strokeWidth={1.5} />
            {ready && count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rosa-600 px-1 text-[11px] font-semibold text-white">{count}</span>
            )}
          </Link>
          <button type="button" className="grid h-11 w-11 place-items-center rounded-full hover:bg-rosa-50 lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="menu-movil" aria-label={open ? 'Cerrar menú' : 'Abrir menú'}>
            {open ? <X className="h-6 w-6" strokeWidth={1.5} /> : <Menu className="h-6 w-6" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="menu-movil" aria-label="Principal" className="border-t border-beige-100 bg-white lg:hidden">
          <ul className="contenedor flex flex-col py-3">
            {NAV.concat({ href: '/carrito', label: 'Carrito de compras' }).map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={`block py-3 font-serif text-[22px] ${isActive(n.href) ? 'text-rosa-700' : 'text-tinta-900'}`}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <SocialRow social={social} className="contenedor pb-4" />
        </nav>
      )}

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[76px] z-50 flex justify-center px-4">
        {lastAdded && (
          <p className="entrada rounded-full bg-tinta-900 px-5 py-2.5 text-[15px] text-white shadow-suave">
            Agregaste «{lastAdded}» al carrito
          </p>
        )}
      </div>
    </header>
  );
}
