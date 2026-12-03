import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHero } from '@/components/PageHero';
import { PolicyText } from '@/components/PolicyText';
import { POLICIES } from '@/lib/policies';

export const dynamicParams = false;
export function generateStaticParams() {
  return POLICIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<'/politicas/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const p = POLICIES.find((x) => x.slug === slug);
  return { title: p?.title ?? 'Políticas' };
}

export default async function PolicyPage({ params }: PageProps<'/politicas/[slug]'>) {
  const { slug } = await params;
  const policy = POLICIES.find((x) => x.slug === slug);
  if (!policy) notFound();
  const other = POLICIES.find((x) => x.slug !== slug)!;
  return (
    <>
      <PageHero title={policy.title} />
      <div className="contenedor max-w-3xl pb-8">
        <PolicyText body={policy.body} />
        <p className="mt-10 border-t border-rosa-100 pt-6 text-[15px]">
          También puedes leer nuestras <Link href={`/politicas/${other.slug}`} className="text-rosa-700 underline underline-offset-4">{other.short.toLowerCase()}</Link>.
        </p>
      </div>
    </>
  );
}
