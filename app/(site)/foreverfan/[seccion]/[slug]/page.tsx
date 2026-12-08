import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, CalendarDays } from 'lucide-react';
import { Beacon } from '@/components/foreverfan/Beacon';
import { ShareRow } from '@/components/foreverfan/ShareRow';
import { PolicyText } from '@/components/PolicyText';
import { FF_DISCLAIMER, formatEventDate, KIND_LABEL, PATH_KIND, postUrl } from '@/lib/foreverfan';
import { getFFPost } from '@/lib/foreverfan-data';

export const revalidate = 60;

async function load(params: Promise<{ seccion: string; slug: string }>) {
  const { seccion, slug } = await params;
  const kind = PATH_KIND[seccion];
  if (!kind) return null;
  return getFFPost(kind, slug);
}

export async function generateMetadata({ params }: PageProps<'/foreverfan/[seccion]/[slug]'>): Promise<Metadata> {
  const post = await load(params);
  if (!post) return { title: 'Forever Fan' };
  const description = post.summary ?? post.body?.slice(0, 160) ?? undefined;
  return {
    title: `${post.title} · Forever Fan`,
    description,
    alternates: { canonical: postUrl(post) },
    openGraph: { title: post.title, description, images: [{ url: post.image || '/foreverfan/og.jpg' }], type: 'article' },
  };
}

/** YouTube o Vimeo incrustado (solo esos dominios). */
function embedUrl(url: string | null) {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

export default async function FFPostPage({ params }: PageProps<'/foreverfan/[seccion]/[slug]'>) {
  const post = await load(params);
  if (!post) notFound();
  const video = embedUrl(post.video_url);

  return (
    <article className="bg-gradient-to-b from-rosa-50 to-white pb-16">
      <Beacon metric={`visita:${post.kind}:${post.slug.slice(0, 60)}`} />
      <div className="contenedor max-w-3xl pt-10">
        <Link href="/foreverfan" className="inline-flex items-center gap-2 text-[15px] text-rosa-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Forever Fan · {KIND_LABEL[post.kind]}
        </Link>
        {post.category && <p className="mt-6 text-[14px] text-rosa-600">{post.category}</p>}
        <h1 className="mt-2 text-[clamp(32px,5vw,52px)] leading-tight text-ciruela-800">{post.title}</h1>
        {post.summary && <p className="mt-4 text-[20px] text-tinta-700">{post.summary}</p>}
        <p className="mt-4 text-[14px] text-tinta-700/80">
          Publicado el {new Intl.DateTimeFormat('es-GT', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(post.publish_at))}
        </p>
        {post.event_at && (
          <p className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-[16px] font-medium text-ciruela-700 shadow-tarjeta">
            <CalendarDays className="h-5 w-5" /> {formatEventDate(post.event_at, post.event_tz)}
            {post.event_tz && <span className="font-normal text-tinta-700">({post.event_tz === 'America/Mexico_City' ? 'hora de Ciudad de México' : post.event_tz === 'America/Guatemala' ? 'hora de Guatemala' : post.event_tz})</span>}
          </p>
        )}
      </div>

      {post.image && (
        <div className="contenedor mt-8 max-w-4xl">
          <Image src={post.image} alt="" width={1200} height={700} className="h-auto w-full rounded-3xl shadow-tarjeta" />
        </div>
      )}

      <div className="contenedor mt-8 max-w-3xl">
        {video && (
          <div className="mb-8 aspect-video overflow-hidden rounded-3xl shadow-tarjeta">
            <iframe src={video} title={post.title} className="h-full w-full" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
          </div>
        )}
        {post.body && <PolicyText body={post.body} />}
        {post.link_url && (
          <a href={`/foreverfan/ir/${post.id}`} target="_blank" rel="noopener noreferrer" className="btn-primario mt-8 gap-2">
            {post.link_label || 'Enlace oficial'} <ArrowUpRight className="h-4 w-4" />
          </a>
        )}
        <div className="mt-10 border-t border-rosa-100 pt-6">
          <p className="mb-3 text-[15px] font-medium text-ciruela-800">Compártelo con tus amigas fans</p>
          <ShareRow title={post.title} path={postUrl(post)} />
        </div>
        <p className="mt-10 text-[13px] text-tinta-700/80">{FF_DISCLAIMER}</p>
      </div>
    </article>
  );
}
