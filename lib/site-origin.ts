/**
 * Dominio público del sitio para enlaces que se comparten (canonical, Open Graph, WhatsApp, Facebook).
 * Usa NEXT_PUBLIC_SITE_URL solo si apunta a un dominio real; si falta o es localhost, usa soyericka.com.
 * Así un enlace compartido desde una prueba local nunca sale con "localhost".
 */
const FROM_ENV = (process.env.NEXT_PUBLIC_SITE_URL ?? '').trim().replace(/\/$/, '');

export const SITE_ORIGIN =
  FROM_ENV && !/localhost|127\.0\.0\.1|vercel\.app/.test(FROM_ENV) ? FROM_ENV : 'https://soyericka.com';
