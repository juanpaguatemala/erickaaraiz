import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SEMILLA, parseSemillaProducts, semillaTotals } from '../lib/semilla.ts';

test('lista de Semilla Mía desde el panel', () => {
  const p = parseSemillaProducts(DEFAULT_SEMILLA.products);
  assert.equal(p.length, 11);
  assert.deepEqual(p.find((x) => x.name === 'Marañón'), { id: 'maranon', name: 'Marañón', price4oz: 30, priceLb: 135 });
  assert.equal(parseSemillaProducts('Sin precio |  | \n| 5 | 6\nSolo libra |  | 40')[0].price4oz, 0);
});

test('totales, mínimo y recargo por tarjeta', () => {
  const p = parseSemillaProducts(DEFAULT_SEMILLA.products);
  const lines = [
    { productId: 'mani-salado', size: 'oz4' as const, quantity: 3 }, // 30
    { productId: 'macadamia', size: 'lb' as const, quantity: 1 }, // 95
  ];
  const transfer = semillaTotals(p, lines, 5, 3000, false);
  assert.equal(transfer.subtotalCents, 12500);
  assert.equal(transfer.surchargeCents, 0);
  const card = semillaTotals(p, lines, 5, 3000, true);
  assert.equal(card.surchargeCents, 775); // 5 % de (125 + 30)
  assert.equal(semillaTotals(p, [{ productId: 'no-existe', size: 'lb', quantity: 1 }], 5).lines.length, 0);
});

test('canastas navideñas: precio por unidad y sin mínimo', async () => {
  const { parseSemillaKits, semillaCatalog, meetsMinimum } = await import('../lib/semilla.ts');
  const kits = parseSemillaKits(DEFAULT_SEMILLA.kits);
  assert.equal(kits.length, 2);
  assert.equal(kits[0].price, 75);
  assert.equal(kits[1].includes.length, 11);
  const cat = semillaCatalog(parseSemillaProducts(DEFAULT_SEMILLA.products), kits);
  const t = semillaTotals(cat, [{ productId: kits[0].id, size: 'kit', quantity: 2 }], 5, 0, true);
  assert.equal(t.subtotalCents, 15000);
  assert.equal(t.surchargeCents, 750);
  assert.equal(meetsMinimum([{ size: 'kit' }], 7500, 10000), true);
  assert.equal(meetsMinimum([{ size: 'oz4' }], 7500, 10000), false);
});
