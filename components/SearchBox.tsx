import { Search } from 'lucide-react';

export function SearchBox({ defaultValue = '', className = '' }: { defaultValue?: string; className?: string }) {
  return (
    <form action="/tienda" method="get" role="search" className={`relative ${className}`}>
      <label htmlFor="buscar" className="sr-only">Buscar productos</label>
      <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-rosa-400" strokeWidth={1.5} />
      <input id="buscar" name="q" type="search" defaultValue={defaultValue} maxLength={80} placeholder="Buscar productos" className="campo rounded-full py-4 pl-14 pr-32" />
      <button type="submit" className="btn-primario absolute right-1.5 top-1/2 -translate-y-1/2 py-2.5">Buscar</button>
    </form>
  );
}
