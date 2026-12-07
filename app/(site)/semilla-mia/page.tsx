import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SemillaOrder } from '@/components/SemillaOrder';
import { getSettings } from '@/lib/data';
import { formatGTQ } from '@/lib/format';
import { recurrenteConfigured } from '@/lib/recurrente';
import { parseSemillaKits, parseSemillaProducts } from '@/lib/semilla';

export const revalidate = 60;
export const metadata: Metadata = {
  title: 'Semilla Mía · Snacks naturales',
  description: 'Maní, gomitas, habas, macadamia y marañón por bolsa de 4 oz o por libra. Entregas en toda Guatemala.',
  openGraph: { images: ['/semilla-mia/logo.webp'] },
};

export default async function SemillaPage({ searchParams }: PageProps<'/semilla-mia'>) {
  const [settings, sp] = await Promise.all([getSettings(), searchParams]);
  const cfg = settings.semilla;
  const products = parseSemillaProducts(cfg.products);
  const kits = cfg.kitsEnabled === 'no' ? [] : parseSemillaKits(cfg.kits);
  const cancelled = sp.cancelado === '1';

  return (
    <div className="bg-[#fbf6ea]">
      <section className="relative overflow-hidden border-b border-[#e5dcc6]">
        <div className="contenedor grid items-center gap-8 py-12 md:grid-cols-[300px_1fr] md:py-16">
          <Image src="/semilla-mia/logo.webp" alt="Semilla Mía, snacks naturales y deliciosos" width={300} height={300} priority className="mx-auto w-56 rounded-[2.5rem] md:w-full" />
          <div>
            <p className="text-[15px] text-[#7a3e16]">Otro emprendimiento de Ericka</p>
            <h1 className="mt-2 font-serif text-[clamp(38px,5.5vw,60px)] leading-[1.05] text-[#2f4a17]">Snacks naturales y deliciosos</h1>
            <p className="mt-4 max-w-xl text-[18px] text-[#3d3424]">{cfg.intro}</p>
            <ul className="mt-6 flex flex-wrap gap-2 text-[14px]">
              <li className="rounded-full bg-white px-3.5 py-1.5 text-[#2f4a17] ring-1 ring-[#d9cfb8]">Bolsa individual de 4 oz (113 g)</li>
              <li className="rounded-full bg-white px-3.5 py-1.5 text-[#2f4a17] ring-1 ring-[#d9cfb8]">También por libra</li>
              {cfg.minOrder > 0 && <li className="rounded-full bg-[#2f6b1f] px-3.5 py-1.5 text-white">Pedido mínimo {formatGTQ(cfg.minOrder)}</li>}
              <li className="rounded-full bg-white px-3.5 py-1.5 text-[#2f4a17] ring-1 ring-[#d9cfb8]">Entregas en toda Guatemala</li>
              {kits.length > 0 && (
                <li><a href="#sm-canastas" className="inline-block rounded-full bg-[#b3261e] px-3.5 py-1.5 text-white hover:bg-[#8f1d17]">🎄 {cfg.kitsTitle}</a></li>
              )}
            </ul>
          </div>
        </div>
      </section>

      <div className="contenedor py-12">
        {cancelled && (
          <p role="status" className="mb-8 rounded-2xl bg-white px-5 py-4 text-[15px] text-[#3d3424] ring-1 ring-[#e5dcc6]">
            El pago con tarjeta no se completó. Puedes intentarlo de nuevo o elegir transferencia.
          </p>
        )}
        {cfg.enabled === 'no' || products.length === 0 ? (
          <p className="rounded-3xl bg-white p-10 text-center text-[18px] text-[#3d3424]">Los pedidos de Semilla Mía están pausados por ahora. Vuelve pronto.</p>
        ) : (
          <SemillaOrder
            products={products}
            kits={kits}
            kitsTitle={cfg.kitsTitle}
            minOrder={cfg.minOrder}
            cardSurcharge={cfg.cardSurcharge}
            shipping={settings.shipping}
            payments={settings.payments}
            cardAvailable={recurrenteConfigured()}
          />
        )}
        <p className="mt-12 text-center text-[15px] text-[#5b5140]">
          Conoce también la <Link href="/tienda" className="text-[#7a3e16] underline underline-offset-4">tienda de Ericka</Link>: belleza, accesorios y estilo de vida.
        </p>
      </div>
    </div>
  );
}
