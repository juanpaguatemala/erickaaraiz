'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { Icon } from './SocialIcons';

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

/** Publicaciones de Instagram con el inserto oficial de Instagram. */
export function InstagramEmbeds({ posts, profileUrl }: { posts: string[]; profileUrl?: string }) {
  useEffect(() => {
    window.instgrm?.Embeds.process();
  }, [posts]);

  return (
    <div>
      <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((url) => (
          <li key={url} className="flex justify-center">
            <blockquote
              className="instagram-media"
              data-instgrm-permalink={url}
              data-instgrm-version="14"
              style={{ background: '#fff', border: 0, borderRadius: 24, margin: 0, maxWidth: 400, minWidth: 280, width: '100%' }}
            >
              <a href={url} target="_blank" rel="noopener noreferrer" className="block p-6 text-center text-[15px] text-ciruela-700">
                Ver esta publicación en Instagram
              </a>
            </blockquote>
          </li>
        ))}
      </ul>
      {profileUrl && (
        <div className="mt-10 text-center">
          <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="btn-primario">
            <Icon name="instagram" className="h-5 w-5" /> Sígueme en Instagram
          </a>
        </div>
      )}
      <Script src="https://www.instagram.com/embed.js" strategy="lazyOnload" onLoad={() => window.instgrm?.Embeds.process()} />
    </div>
  );
}
