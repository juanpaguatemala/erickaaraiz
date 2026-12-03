/** Pago por transferencia bancaria (con descuento) y WhatsApp de ventas. */
export interface PaymentSettings {
  transferEnabled: string; // 'si' | 'no'
  transferDiscount: number; // porcentaje sobre el subtotal de productos
  bank1Name: string;
  bank1Type: string;
  bank1Number: string;
  bank1Holder: string;
  bank2Name: string;
  bank2Type: string;
  bank2Number: string;
  bank2Holder: string;
  /** Número de WhatsApp de ventas, con código de país, solo dígitos. */
  whatsapp: string;
}

export const DEFAULT_PAYMENTS: PaymentSettings = {
  transferEnabled: 'si',
  transferDiscount: 5,
  bank1Name: 'Banco G&T Continental',
  bank1Type: 'Monetaria',
  bank1Number: '066-0013214-2',
  bank1Holder: 'Juan Pablo Josué Coronado Mata',
  bank2Name: 'Banco Industrial (BI)',
  bank2Type: 'Ahorro',
  bank2Number: '3669711',
  bank2Holder: 'Juan Pablo Josué Coronado Mata',
  whatsapp: '50237588450',
};

export interface BankAccount { bank: string; type: string; number: string; holder: string }

export function bankAccounts(p: PaymentSettings): BankAccount[] {
  return [
    { bank: p.bank1Name, type: p.bank1Type, number: p.bank1Number, holder: p.bank1Holder },
    { bank: p.bank2Name, type: p.bank2Type, number: p.bank2Number, holder: p.bank2Holder },
  ].filter((a) => a.number.trim());
}

export const transferEnabled = (p: PaymentSettings) => p.transferEnabled !== 'no' && bankAccounts(p).length > 0;

/** Descuento en centavos sobre el subtotal de productos (no aplica al envío). */
export function transferDiscountCents(subtotalCents: number, pct: number): number {
  const p = Math.min(50, Math.max(0, Number(pct) || 0));
  return Math.round((subtotalCents * p) / 100);
}

export function whatsappLink(number: string, text: string): string {
  const digits = number.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function normalizePayments(raw: Partial<PaymentSettings> | null | undefined): PaymentSettings {
  const p = { ...DEFAULT_PAYMENTS, ...(raw ?? {}) };
  const n = Number(p.transferDiscount);
  p.transferDiscount = Number.isFinite(n) && n >= 0 && n <= 50 ? n : DEFAULT_PAYMENTS.transferDiscount;
  p.whatsapp = String(p.whatsapp || DEFAULT_PAYMENTS.whatsapp).replace(/\D/g, '');
  return p;
}
