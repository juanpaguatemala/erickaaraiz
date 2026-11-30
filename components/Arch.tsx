/** Retrato con marco redondeado y un segundo marco rosado desplazado. */
export function ArchPortrait({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div aria-hidden="true" className="absolute -bottom-3 -right-3 h-full w-full rounded-[40px] border border-rosa-300" />
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[40px] bg-gradient-to-b from-rosa-200 to-rosa-100 shadow-suave">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center" aria-hidden="true">
            <span className="font-script text-[110px] leading-none text-rosa-300">E</span>
          </div>
        )}
      </div>
    </div>
  );
}
