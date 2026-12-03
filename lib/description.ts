/**
 * Da formato a las descripciones de producto para mostrarlas ordenadas.
 * Muchas llegan del proveedor en un solo bloque ("– Especificaciones del Producto: Color: … Material: …").
 * Aquí se separan en secciones ("Especificaciones del Producto", "Modo de Uso") y en líneas "Etiqueta: texto".
 */
export type DescBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'item'; label: string; text: string }
  | { kind: 'text'; text: string };

const UP = 'A-ZÁÉÍÓÚÑÜ¿';
const MAX_LABEL_WORDS = 8;

/** Etiquetas al inicio o después de un punto: pueden ser largas ("Técnica de Curvatura Natural en 3 Pasos:"). */
const LONG_LABEL = new RegExp(`(?<=^|[.!?)]\\s+)([${UP}][^.:!?\\n]{0,60}?):\\s`, 'gu');
/** Etiquetas cortas en medio del texto, sin punto antes ("… 7.5 g Acabado: matte Tono: Banana"). */
const SHORT_LABEL = new RegExp(`(?<=\\s)([${UP}][\\p{L}\\d/()+-]*(?:\\s[\\p{Ll}\\d][\\p{L}\\d/()+-]*){0,2}):\\s`, 'gu');
/** Marcador de sección: "– Modo de Uso:" o "- Ingredientes:". */
const SECTION = new RegExp(`(?:^|\\s)[–—-]\\s+(?=[${UP}][^.:!?\\n]{1,60}:\\s)`, 'gu');

const words = (s: string) => s.trim().split(/\s+/).length;

function splitLine(line: string): DescBlock[] {
  const marks: { start: number; end: number; label: string }[] = [];
  for (const m of line.matchAll(LONG_LABEL)) {
    if (words(m[1]) <= MAX_LABEL_WORDS) marks.push({ start: m.index!, end: m.index! + m[0].length, label: m[1].trim() });
  }
  for (const m of line.matchAll(SHORT_LABEL)) {
    const s = m.index!;
    const e = s + m[0].length;
    if (!marks.some((k) => s < k.end && e > k.start)) marks.push({ start: s, end: e, label: m[1].trim() });
  }
  marks.sort((a, b) => a.start - b.start);

  const out: DescBlock[] = [];
  const lead = line.slice(0, marks[0]?.start ?? line.length).trim();
  if (lead) out.push({ kind: 'text', text: lead });
  marks.forEach((k, i) => {
    const text = line.slice(k.end, marks[i + 1]?.start ?? line.length).trim();
    out.push(text ? { kind: 'item', label: k.label, text } : { kind: 'heading', text: k.label });
  });
  return out;
}

export function formatDescription(raw: string | null | undefined): DescBlock[] {
  if (!raw) return [];
  const text = raw.replace(/\r\n?/g, '\n').replace(SECTION, '\n');
  return text
    .split(/\n+/)
    .map((l) => l.trim().replace(/^[–—-]\s+/, ''))
    .filter(Boolean)
    .flatMap(splitLine);
}
