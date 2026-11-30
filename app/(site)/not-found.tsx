import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="contenedor max-w-xl pt-20 text-center">
      <h1 className="text-[56px] italic">No encontré esta página</h1>
      <p className="mt-4 text-tinta-700">Puede que el producto ya no esté disponible.</p>
      <Link href="/tienda" className="btn-primario mt-8">Ir a la tienda</Link>
    </div>
  );
}
