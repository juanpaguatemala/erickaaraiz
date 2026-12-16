import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PrelovedBrowser } from '@/components/PrelovedBrowser';
import { getPrelovedProducts, getSettings } from '@/lib/data';
import { PRELOVED } from '@/lib/preloved';

export const revalidate = 60;
export const metadata: Metadata = {
  title: 'Pre-Loved · Prendas de segunda mano',
  description: 'Vestidos, blusas y chaquetas de segunda mano en excelente estado, seleccionados por Ericka. Piezas únicas desde Q75, con entrega en toda Guatemala.',
  alternates: { canonical: '/preloved' },
  openGraph: { images: ['/preloved-fotos/og.jpg'] },
};

export default async function PrelovedPage() {
  const [settings, products] = await Promise.all([getSettings(), getPrelovedProducts()]);
  const prices = products.filter((p) => p.availability !== 'agotado').map((p) => p.sale_price ?? p.provider_price);
  const from = prices.length ? Math.min(...prices) : null;

  return (
    <div className="bg-gradient-to-b from-rosa-50 to-white">
      <section className="border-b border-rosa-100">
        <div className="contenedor grid items-center gap-8 py-12 md:grid-cols-[320px_1fr] md:gap-12 md:py-16">
          <Image src="/preloved-fotos/logo.webp" alt="Pre-Loved by Ericka: nuevas oportunidades para cosas bonitas" width={320} height={320} priority className="mx-auto w-60 rounded-[2.5rem] shadow-tarjeta md:w-full" />
          <div>
            <h1 className="font-serif text-[clamp(36px,5.2vw,58px)] leading-[1.05] text-ciruela-800">Una segunda vida, nuevas historias</h1>
            <div className="mt-5 grid max-w-2xl gap-3 text-[17px] leading-relaxed text-tinta-700">
              <p>{PRELOVED.paragraphs[1]}</p>
              <p>{PRELOVED.paragraphs[2]}</p>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2 text-[14px]">
              <li className="rounded-full bg-ciruela-700 px-3.5 py-1.5 text-white">Piezas únicas: hay una de cada una</li>
              {from !== null && <li className="rounded-full bg-white px-3.5 py-1.5 text-ciruela-700 ring-1 ring-rosa-200">Desde Q{Math.round(from)}</li>}
              <li className="rounded-full bg-white px-3.5 py-1.5 text-ciruela-700 ring-1 ring-rosa-200">En excelente estado</li>
              <li className="rounded-full bg-white px-3.5 py-1.5 text-ciruela-700 ring-1 ring-rosa-200">Entregas en toda Guatemala</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="contenedor py-12">
        <PrelovedBrowser products={products} pricing={settings.commerce} />

        <section aria-labelledby="pl-como" className="mt-16 grid gap-6 rounded-3xl bg-white p-7 ring-1 ring-rosa-100 sm:p-9 md:grid-cols-3">
          <h2 id="pl-como" className="sr-only">Cómo comprar</h2>
          <div>
            <h3 className="font-serif text-[22px] text-ciruela-800">Aparta la tuya</h3>
            <p className="mt-2 text-[16px] text-tinta-700">Cada prenda es única. Cuando se completa el pago queda marcada como vendida, así que si te gusta, no la dejes ir.</p>
          </div>
          <div>
            <h3 className="font-serif text-[22px] text-ciruela-800">Paga como prefieras</h3>
            <p className="mt-2 text-[16px] text-tinta-700">Con tarjeta o por transferencia bancaria, igual que en el resto de la tienda. Puedes combinarla con otros productos en el mismo pedido.</p>
          </div>
          <div>
            <h3 className="font-serif text-[22px] text-ciruela-800">Recíbela en casa</h3>
            <p className="mt-2 text-[16px] text-tinta-700">
              Entregas en toda Guatemala o recoge en zona 13. Revisa las <Link href="/politicas/envios" className="text-rosa-700 underline underline-offset-4">políticas de entrega</Link>.
            </p>
          </div>
        </section>

        <p className="mt-10 text-center font-medium text-ciruela-700">{PRELOVED.signature}</p>
        <p className="mt-3 text-center text-[15px] text-tinta-700">
          Conoce también la <Link href="/tienda" className="text-rosa-700 underline underline-offset-4">tienda de Ericka</Link> y <Link href="/semilla-mia" className="text-rosa-700 underline underline-offset-4">Semilla Mía</Link>.
        </p>
      </div>
    </div>
  );
}
