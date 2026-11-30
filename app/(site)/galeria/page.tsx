import type { Metadata } from 'next';
import { Gallery } from '@/components/Gallery';
import { PageHero } from '@/components/PageHero';
import { getGallery } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Galería' };

export default async function GalleryPage() {
  const { photos, categories } = await getGallery();
  return (
    <>
      <PageHero title="Mi" script="galería" subtitle="Estilo de vida, belleza, hogar y los momentos que comparto." />
      <div className="contenedor pt-12">
        <Gallery photos={photos} categories={categories} />
      </div>
    </>
  );
}
