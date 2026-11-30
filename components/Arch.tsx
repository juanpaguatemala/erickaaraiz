/** Retrato en marco de arco: el elemento distintivo del sitio. */
export function ArchPortrait({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div aria-hidden="true" className="arco absolute -inset-3 border border-oro-400/60" />
      <div className="arco relative aspect-[3/4] w-full bg-gradient-to-b from-rosa-100 via-rosa-50 to-champagne-100">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center" aria-hidden="true">
            <span className="font-serif text-[120px] italic leading-none text-rosa-200">E</span>
          </div>
        )}
      </div>
    </div>
  );
}
