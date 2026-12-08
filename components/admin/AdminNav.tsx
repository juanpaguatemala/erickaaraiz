'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITEMS = [
  { href: '/admin', label: 'Resumen' },
  { href: '/admin/contenido', label: 'Contenido y redes' },
  { href: '/admin/galeria', label: 'Galería' },
  { href: '/admin/colaboraciones', label: 'Colaboraciones' },
  { href: '/admin/productos', label: 'Productos' },
  { href: '/admin/pedidos', label: 'Pedidos' },
  { href: '/admin/cobros', label: 'POS Cobros' },
  { href: '/admin/listas', label: 'Listas de deseos' },
  { href: '/admin/foreverfan', label: 'Forever Fan' },
  { href: '/admin/mensajes', label: 'Mensajes' },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Panel" className="overflow-x-auto px-3 pb-3 lg:px-3">
      <ul className="flex gap-1 lg:flex-col">
        {ITEMS.map((i) => {
          const active = i.href === '/admin' ? path === '/admin' : path.startsWith(i.href);
          return (
            <li key={i.href}>
              <Link href={i.href} aria-current={active ? 'page' : undefined} className={`block whitespace-nowrap rounded-xl px-3 py-2 text-[15px] ${active ? 'bg-rosa-50 font-medium text-rosa-700' : 'text-tinta-700 hover:bg-beige-50'}`}>
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
