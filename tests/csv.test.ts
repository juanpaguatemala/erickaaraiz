import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCatalogCsv, parsePrice } from '../lib/csv.ts';

test('formatos de precio guatemaltecos', () => {
  assert.equal(parsePrice('Q1,399.00'), 1399);
  assert.equal(parsePrice('Q 149'), 149);
  assert.equal(parsePrice('1.399,50'), 1399.5);
  assert.equal(parsePrice('149,50'), 149.5);
  assert.equal(parsePrice('abc'), null);
  assert.equal(parsePrice(''), null);
});

test('la plantilla se importa sin errores', () => {
  const r = parseCatalogCsv(readFileSync(new URL('../public/plantilla-productos.csv', import.meta.url), 'utf8'));
  assert.equal(r.errors.length, 0);
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].provider_price, 149);
  assert.equal(r.rows[0].images.length, 2);
  assert.equal(r.rows[0].active, true);
});

test('encabezados alternativos, punto y coma y errores por fila', () => {
  const csv = 'SKU;Producto;Precio;Stock;Categoría\nA1;Perfume floral;Q250.00;0;Belleza\n;Sin id;10;;\nA3;Sin precio;;;';
  const r = parseCatalogCsv(csv);
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].availability, 'agotado'); // existencias 0
  assert.equal(r.rows[0].category, 'Belleza');
  assert.equal(r.errors.length, 2);
});

test('id tomado de la URL de CompraYa si falta', () => {
  const r = parseCatalogCsv('nombre,precio_proveedor,url_original\nScooter,249,https://www.comprayagt.com/products/SCOOTER-MUSICAL-p442734218');
  assert.equal(r.rows[0].provider_product_id, '442734218');
});

test('precio_venta opcional: ausente, vacío o con valor', () => {
  assert.equal(parseCatalogCsv('nombre,precio_proveedor,id_proveedor\nA,10,1').rows[0].sale_price, undefined);
  assert.equal(parseCatalogCsv('nombre,precio_proveedor,precio_venta,id_proveedor\nA,10,,1').rows[0].sale_price, undefined);
  assert.equal(parseCatalogCsv('nombre,precio_proveedor,precio_venta,id_proveedor\nA,10,Q199,1').rows[0].sale_price, 199);
});
