import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orderTotals, priceWithShipping, salePrice } from '../lib/pricing.ts';

test('ejemplo del documento: Q100 → venta Q118 → total Q148', () => {
  assert.equal(salePrice(100), 118);
  assert.equal(priceWithShipping(100), 148);
});

test('redondeo a centavos', () => {
  assert.equal(salePrice(149), 175.82); // 149 × 1.18 = 175.82
  assert.equal(salePrice(99.99), 117.99); // 117.9882 → 117.99
  assert.equal(salePrice(0.01), 0.01);
});

test('envío por pedido se cobra una sola vez', () => {
  const t = orderTotals([{ providerPrice: 100, quantity: 2 }, { providerPrice: 50, quantity: 1 }]);
  assert.deepEqual([t.subtotal, t.shipping, t.total], [295, 30, 325]);
  assert.deepEqual(t.lines.map((l) => l.lineTotal), [236, 59]);
});

test('envío por producto multiplica por unidades', () => {
  const t = orderTotals([{ providerPrice: 100, quantity: 2 }], { markupPercent: 18, shippingFee: 30, shippingMode: 'por_producto' });
  assert.deepEqual([t.subtotal, t.shipping, t.total], [236, 60, 296]);
});

test('carrito vacío no cobra envío', () => {
  assert.equal(orderTotals([]).total, 0);
});

test('precio de venta fijo reemplaza al calculado', async () => {
  const { unitPrice } = await import('../lib/pricing.ts');
  assert.equal(unitPrice(100, 199), 199);
  assert.equal(unitPrice(100, null), 118);
  assert.equal(unitPrice(100, undefined), 118);
  const t = orderTotals([{ providerPrice: 100, fixedPrice: 199, quantity: 2 }, { providerPrice: 50, quantity: 1 }]);
  assert.deepEqual([t.subtotal, t.shipping, t.total], [457, 30, 487]);
});
