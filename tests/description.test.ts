import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDescription } from '../lib/description.ts';

test('separa secciones y etiquetas de una descripción en un solo bloque', () => {
  const b = formatDescription('– Especificaciones del Producto: Color: Negro. Material: Acero inoxidable. - Modo de Uso: Preparación: Usar sobre pestañas limpias.');
  assert.deepEqual(b, [
    { kind: 'heading', text: 'Especificaciones del Producto' },
    { kind: 'item', label: 'Color', text: 'Negro.' },
    { kind: 'item', label: 'Material', text: 'Acero inoxidable.' },
    { kind: 'heading', text: 'Modo de Uso' },
    { kind: 'item', label: 'Preparación', text: 'Usar sobre pestañas limpias.' },
  ]);
});

test('etiquetas cortas sin punto y texto normal', () => {
  const b = formatDescription('Presentación: 7.5 g Acabado: matte Tono: Banana');
  assert.deepEqual(b.map((x) => (x.kind === 'item' ? x.label : x.kind)), ['Presentación', 'Acabado', 'Tono']);
  assert.deepEqual(formatDescription('Un texto simple sin etiquetas.'), [{ kind: 'text', text: 'Un texto simple sin etiquetas.' }]);
  assert.equal(formatDescription('Marca: X.\r\n\r\nTono: Rojo.').length, 2);
});
