/** Convierte el texto del panel en enlaces válidos de Instagram (publicaciones o reels), sin duplicados, máximo 12. */
export function getInstagramPosts(raw: string): string[] {
  const out: string[] = [];
  for (const line of raw.split(/[\s,]+/)) {
    const m = line.trim().match(/^https?:\/\/(?:www\.)?instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(p|reel|tv)\/([A-Za-z0-9_-]+)/);
    if (!m) continue;
    const url = `https://www.instagram.com/${m[1] === 'tv' ? 'p' : m[1]}/${m[2]}/`;
    if (!out.includes(url)) out.push(url);
    if (out.length >= 12) break;
  }
  return out;
}
