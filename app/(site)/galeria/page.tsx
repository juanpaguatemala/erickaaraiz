import type { Metadata } from 'next';
import { Gallery } from '@/components/Gallery';
import { getGallery } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Galería' };

export default async function GalleryPage() {
  const { photos, categories } = await getGallery();
  return (
    <div className="contenedor pt-10 md:pt-16">
      <h1 className="text-[clamp(44px,7vw,80px)] italic">Galería</h1>
      <p className="mt-4 max-w-xl text-tinta-700">Estilo de vida, belleza, hogar y los momentos que comparto.</p>
      <div className="mt-10">
        <Gallery photos={photos} categories={categories} />
      </div>
    </div>
  );
}
