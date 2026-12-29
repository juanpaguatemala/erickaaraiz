/** Texto que acompaña a todo producto de la categoría Pre-Loved. */
export const PRELOVED = {
  title: 'Pre-Loved 💖 | Una segunda vida, nuevas historias',
  paragraphs: [
    'Hay cosas bonitas que merecen una segunda oportunidad.',
    'Pre-Loved es nuestro espacio dedicado a prendas, accesorios y artículos de segunda mano, seleccionados con cariño para que puedan formar parte de nuevas historias.',
    'Son productos que ya han tenido un hogar y que todavía tienen mucho por ofrecer, permitiéndote disfrutar de estilo, calidad y precios accesibles.',
    'Creemos en una forma de comprar más consciente, aprovechando lo que ya existe y dando una nueva vida a aquello que merece seguir siendo especial.',
    'Porque algo no tiene que ser nuevo para convertirse en tu favorito. 🌷',
  ],
  signature: 'Pre-Loved by Ericka — Nuevas oportunidades para cosas bonitas.',
};

const norm = (s: string | null | undefined) => (s ?? '').normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase();

/** Reconoce la categoría aunque se llame «Preloved», «Pre-Loved» o «pre-loved». */
export const isPreloved = (slug?: string | null, name?: string | null) => norm(slug) === 'preloved' || norm(name) === 'preloved';

/** Talla escrita en el nombre: «Vestido Zara · Talla M» → «M». */
export function prelovedSize(name: string): string | null {
  const m = name.match(/talla\s+([^·—|,]+?)\s*$/i);
  return m ? m[1].trim() : null;
}

/** Tipo de prenda según la primera palabra del nombre. */
export function prelovedType(name: string): string {
  const w = name.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
  if (w.startsWith('vestido')) return 'Vestidos';
  if (w.startsWith('blusa') || w.startsWith('camisa') || w.startsWith('top')) return 'Blusas';
  if (w.startsWith('chaqueta') || w.startsWith('chaleco') || w.startsWith('blazer') || w.startsWith('saco') || w.startsWith('abrigo') || w.startsWith('sueter') || w.startsWith('suéter')) return 'Chaquetas y chalecos';
  if (w.startsWith('pantal') || w.startsWith('falda') || w.startsWith('short')) return 'Pantalones y faldas';
  return 'Otros';
}
