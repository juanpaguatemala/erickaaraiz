import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';

// Se ejecuta con --conditions=react-server para que 'server-only' no bloquee la importación.
const { verifyWebhook } = await import('../lib/recurrente.ts');

const secret = 'whsec_' + Buffer.from('clave-de-prueba-123').toString('base64');
const sign = (id: string, ts: string, body: string) =>
  'v1,' + createHmac('sha256', Buffer.from(secret.slice(6), 'base64')).update(`${id}.${ts}.${body}`).digest('base64');

test('firma válida se acepta, alterada se rechaza', () => {
  const body = JSON.stringify({ event_type: 'intent.succeeded', checkout: { id: 'ch_1' } });
  const ts = String(Math.floor(Date.now() / 1000));
  const h = new Headers({ 'svix-id': 'msg_1', 'svix-timestamp': ts, 'svix-signature': `v1,AAAA ${sign('msg_1', ts, body)}` });
  assert.equal(verifyWebhook(body, h, secret), true);
  assert.equal(verifyWebhook(body + ' ', h, secret), false);
  assert.equal(verifyWebhook(body, h, 'whsec_' + Buffer.from('otra').toString('base64')), false);
});

test('timestamp vencido se rechaza', () => {
  const body = '{}';
  const ts = String(Math.floor(Date.now() / 1000) - 3600);
  const h = new Headers({ 'svix-id': 'm', 'svix-timestamp': ts, 'svix-signature': sign('m', ts, body) });
  assert.equal(verifyWebhook(body, h, secret), false);
});
