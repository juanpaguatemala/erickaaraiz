import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

/** Integración con Recurrente (https://docs.recurrente.com). Montos en centavos de GTQ. */
const BASE = 'https://app.recurrente.com/api';

/** Basta la llave secreta (sk_…). La pública es opcional: las cuentas nuevas de Recurrente ya no la muestran. */
export const recurrenteConfigured = () => Boolean(process.env.RECURRENTE_SECRET_KEY);

function headers(): Record<string, string> {
  const h: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-SECRET-KEY': process.env.RECURRENTE_SECRET_KEY ?? '',
  };
  if (process.env.RECURRENTE_PUBLIC_KEY) h['X-PUBLIC-KEY'] = process.env.RECURRENTE_PUBLIC_KEY;
  return h;
}

export interface CheckoutItem {
  name: string;
  amount_in_cents: number;
  quantity: number;
  image_url?: string;
}

export async function createCheckout(input: {
  items: CheckoutItem[];
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
}): Promise<{ id: string; checkoutUrl: string }> {
  const res = await fetch(`${BASE}/checkouts`, {
    method: 'POST',
    headers: headers(),
    cache: 'no-store',
    body: JSON.stringify({
      items: input.items.map((i) => ({ ...i, currency: 'GTQ' })),
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      metadata: input.metadata,
    }),
  });
  const body = (await res.json().catch(() => ({}))) as { id?: string; checkout_url?: string; error?: string };
  if (!res.ok || !body.checkout_url) {
    throw new Error(`Recurrente respondió ${res.status}: ${body.error ?? 'sin checkout_url'}`);
  }
  const id = body.id ?? body.checkout_url.match(/(ch_[a-z0-9]+)/i)?.[1] ?? '';
  return { id, checkoutUrl: body.checkout_url };
}

export async function getCheckoutStatus(id: string): Promise<{ status: string; paymentId: string | null } | null> {
  const res = await fetch(`${BASE}/checkouts/${encodeURIComponent(id)}`, { headers: headers(), cache: 'no-store' });
  if (!res.ok) return null;
  const body = (await res.json()) as { status?: string; payment?: { id?: string } | null };
  return { status: body.status ?? 'unknown', paymentId: body.payment?.id ?? null };
}

/**
 * Verificación de firma Svix (Standard Webhooks), según la guía de Recurrente:
 * contenido firmado = `${svix-id}.${svix-timestamp}.${cuerpo}`, HMAC-SHA256 con la llave
 * en base64 que sigue a "whsec_". La cabecera puede traer varias firmas "v1,<base64>".
 */
export function verifyWebhook(rawBody: string, h: Headers, secret: string, toleranceSec = 300): boolean {
  const id = h.get('svix-id') ?? h.get('webhook-id');
  const ts = h.get('svix-timestamp') ?? h.get('webhook-timestamp');
  const sigHeader = h.get('svix-signature') ?? h.get('webhook-signature');
  if (!id || !ts || !sigHeader || !secret) return false;
  const tsNum = Number(ts);
  if (!Number.isFinite(tsNum) || Math.abs(Date.now() / 1000 - tsNum) > toleranceSec) return false;

  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key).update(`${id}.${ts}.${rawBody}`).digest();
  return sigHeader.split(' ').some((part) => {
    const [version, sig] = part.split(',');
    if (version !== 'v1' || !sig) return false;
    const given = Buffer.from(sig, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
