import type { Metadata } from 'next';
import { Gallery } from '@/components/Gallery';
import { InstagramEmbeds } from '@/components/InstagramEmbeds';
import { PageHero, SectionTitle } from '@/components/PageHero';
import { Icon } from '@/components/SocialIcons';
import { getGallery, getSettings } from '@/lib/data';
import { getInstagramPosts } from '@/lib/instagram';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Galería' };

export default async function GalleryPage() {
  const [{ photos, categories }, settings] = await Promise.all([getGallery(), getSettings()]);
  const posts = getInstagramPosts(settings.instagram.posts);
  const profile = settings.social.instagram;

  return (
    <>
      <PageHero title="Mi" script="galería" subtitle="Estilo de vida, belleza, hogar y los momentos que comparto." />

      {photos.length > 0 && (
        <div className="contenedor pt-12">
          <Gallery photos={photos} categories={categories} />
        </div>
      )}

      {posts.length > 0 && (
        <section className={`contenedor ${photos.length ? 'pt-20' : 'pt-12'}`}>
          <SectionTitle title="Sígueme en" script="Instagram" subtitle="Lo más reciente que he compartido." />
          <div className="mt-10">
            <InstagramEmbeds posts={posts} profileUrl={profile || undefined} />
          </div>
        </section>
      )}

      {photos.length === 0 && posts.length === 0 && (
        <div className="contenedor pt-12 text-center">
          <p className="text-tinta-700">Muy pronto compartiré aquí mis fotografías.</p>
          {profile && (
            <a href={profile} target="_blank" rel="noopener noreferrer" className="btn-primario mt-6">
              <Icon name="instagram" className="h-5 w-5" /> Mientras tanto, sígueme en Instagram
            </a>
          )}
        </div>
      )}
    </>
  );
}
