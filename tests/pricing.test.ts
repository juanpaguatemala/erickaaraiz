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

test('envío según método, departamento y envío gratis', async () => {
  const { shippingCents, missingForFree, DEFAULT_SHIPPING: s } = await import('../lib/shipping.ts');
  assert.equal(shippingCents('recoger', 'Petén', 10000, s), 0);
  assert.equal(shippingCents('forza', 'Guatemala', 10000, s), 3000);
  assert.equal(shippingCents('forza', 'Petén', 10000, s), 4000);
  assert.equal(shippingCents('cargo', 'Guatemala', 10000, s), 3500);
  assert.equal(shippingCents('cargo', 'Quetzaltenango', 10000, s), 4500);
  assert.equal(shippingCents('cargo', 'Quetzaltenango', 80000, s), 0); // Q800 → gratis
  assert.equal(shippingCents('forza', 'Petén', 79999, s), 4000);
  assert.equal(shippingCents('forza', 'Guatemala', 10000, { ...s, forzaEnabled: 'no' }), null);
  assert.equal(missingForFree(650, s), 150);
  assert.equal(missingForFree(900, s), 0);
  const t = orderTotals([{ providerPrice: 100, quantity: 1 }], undefined, 4000);
  assert.deepEqual([t.subtotal, t.shipping, t.total], [118, 40, 158]);
});

test('descuento por transferencia y enlace de WhatsApp', async () => {
  const { transferDiscountCents, whatsappLink, bankAccounts, DEFAULT_PAYMENTS } = await import('../lib/payments.ts');
  assert.equal(transferDiscountCents(65000, 5), 3250); // Q650 → Q32.50
  assert.equal(transferDiscountCents(12345, 5), 617);
  assert.equal(transferDiscountCents(10000, 0), 0);
  assert.equal(transferDiscountCents(10000, 90), 5000); // tope 50 %
  assert.equal(whatsappLink('+502 3758-8450', 'Hola á'), 'https://wa.me/50237588450?text=Hola%20%C3%A1');
  assert.equal(bankAccounts({ ...DEFAULT_PAYMENTS, bank2Number: '' }).length, 1);
});
