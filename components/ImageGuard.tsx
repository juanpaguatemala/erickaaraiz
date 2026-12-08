'use client';

import { useEffect } from 'react';

/**
 * Bloquea el menú del clic derecho y el arrastre solo sobre imágenes
 * del sitio público. Textos y links siguen funcionando normal.
 * Nota: es una barrera básica; no impide capturas de pantalla.
 */
export function ImageGuard() {
  useEffect(() => {
    const esImagen = (t: EventTarget | null) =>
      t instanceof Element && !!t.closest('img, picture, video');

    const bloquear = (e: Event) => {
      if (esImagen(e.target)) e.preventDefault();
    };

    document.body.classList.add('proteger-imagenes');
    document.addEventListener('contextmenu', bloquear);
    document.addEventListener('dragstart', bloquear);

    return () => {
      document.body.classList.remove('proteger-imagenes');
      document.removeEventListener('contextmenu', bloquear);
      document.removeEventListener('dragstart', bloquear);
    };
  }, []);

  return null;
}
