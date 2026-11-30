/** Ilustraciones de línea fina (originales) para el estilo del sitio. */

export function Lotus({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 32" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M24 4c4 5 4 14 0 22-4-8-4-17 0-22Z" fill="currentColor" fillOpacity=".18" />
      <path d="M24 26c-3-6-9-12-15-13 0 7 6 13 15 13Z" fill="currentColor" fillOpacity=".12" />
      <path d="M24 26c3-6 9-12 15-13 0 7-6 13-15 13Z" fill="currentColor" fillOpacity=".12" />
      <path d="M24 26c-6-2-14-3-20 0 6 3 14 3 20 0Z" />
      <path d="M24 26c6-2 14-3 20 0-6 3-14 3-20 0Z" />
    </svg>
  );
}

export function LeafSprig({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 220" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M30 210C60 160 80 110 130 20" />
      <path d="M55 165c-22-4-38-20-42-40 22 2 38 18 42 40Z" />
      <path d="M62 150c6-22 24-36 46-38-4 22-22 36-46 38Z" />
      <path d="M80 112c-20-8-32-26-32-46 20 6 32 24 32 46Z" />
      <path d="M88 98c10-20 30-30 52-28-8 20-28 30-52 28Z" />
      <path d="M108 60c-14-14-18-34-12-52 16 10 20 32 12 52Z" />
    </svg>
  );
}

/** Perfil femenino en una sola línea, para la tarjeta de llamada a la acción. */
export function FaceLine({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 240" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M120 20c-38-6-70 20-72 58-1 18 4 30 2 42-2 10-12 18-10 26 2 6 10 6 14 8-4 6-2 12 4 14-2 6 2 12 10 12 10 0 22-4 30 2 8 6 10 22 6 40" />
      <path d="M120 20c34 6 56 36 52 74-4 34-22 54-22 80 0 20 10 36 20 46" />
      <path d="M78 96c6-4 14-4 20 0" />
      <path d="M84 104c4 2 8 2 12 0" />
      <path d="M60 140c6 2 12 0 16-4" />
      <path d="M120 20c-10 20-8 40 6 58" />
    </svg>
  );
}

/** Onda suave para separar la portada de la siguiente sección. */
export function Wave({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true" className={className}>
      <path d="M0 40C240 80 480 0 720 30s480 50 720 10V80H0Z" fill="currentColor" />
    </svg>
  );
}
