import type { Metadata } from 'next';
import Link from 'next/link';
import { PolicyText } from '@/components/PolicyText';
import { FF_TERMS } from '@/lib/foreverfan-legal';

export const metadata: Metadata = { title: 'Términos y autorización de publicación · Forever Fan' };

export default function Page() {
  return (
    <div className="contenedor max-w-3xl py-14">
      <Link href="/foreverfan" className="text-[15px] text-rosa-700 hover:underline">← Forever Fan</Link>
      <h1 className="mt-4 text-[clamp(32px,5vw,46px)] text-ciruela-800">Términos y autorización de publicación</h1>
      <div className="mt-8"><PolicyText body={FF_TERMS} /></div>
    </div>
  );
}
