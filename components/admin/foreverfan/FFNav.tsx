'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITEMS = [
  { href: '/admin/foreverfan', label: 'Resumen' },
  { href: '/admin/foreverfan/publicaciones', label: 'Publicaciones' },
  { href: '/admin/foreverfan/recuerdos', label: 'Recuerdos' },
  { href: '/admin/foreverfan/comunidad', label: 'Comunidad' },
  { href: '/admin/foreverfan/essentials', label: 'Fan Essentials' },
  { href: '/admin/foreverfan/ajustes', label: 'Ajustes y secciones' },
];

export function FFNav() {
  const path = usePathname();
  return (
    <nav aria-label="Forever Fan" className="mb-8 flex flex-wrap gap-2">
      {ITEMS.map((i) => {
        const active = i.href === '/admin/foreverfan' ? path === i.href : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={active ? 'page' : undefined} className={`rounded-full px-4 py-2 text-[14px] ${active ? 'bg-ciruela-700 text-white' : 'bg-white text-tinta-700 ring-1 ring-beige-100 hover:ring-rosa-300'}`}>
            {i.label}
          </Link>
        );
      })}
      <Link href="/foreverfan" target="_blank" className="rounded-full px-4 py-2 text-[14px] text-rosa-700 hover:underline">Ver página ↗</Link>
    </nav>
  );
}
