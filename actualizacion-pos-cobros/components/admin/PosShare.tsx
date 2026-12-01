'use client';

import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { formatGTQ } from '@/lib/format';
import { Icon } from '../SocialIcons';

export function posWhatsappUrl(url: string, concept: string, amount: number, name?: string | null, phone?: string | null) {
  const text = `Hola${name ? ` ${name}` : ''}, te comparto el enlace para pagar «${concept}» por ${formatGTQ(amount)}:\n${url}\n\nPuedes pagar con tarjeta de forma segura a través de Recurrente. ¡Gracias!`;
  const digits = (phone ?? '').replace(/\D/g, '');
  const full = digits.length === 8 ? `502${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}

/** Botones para compartir un link de cobro. */
export function PosShare({ url, concept, amount, name, phone, compact = false }: { url: string; concept: string; amount: number; name?: string | null; phone?: string | null; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const t = document.createElement('textarea');
      t.value = url;
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const size = compact ? 'px-3 py-1.5 text-[13px]' : 'px-4 py-2.5 text-[14px]';
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={copy} className={`btn-suave ${size}`}>
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Copiado' : 'Copiar link'}
      </button>
      <a href={posWhatsappUrl(url, concept, amount, name, phone)} target="_blank" rel="noopener noreferrer" className={`btn bg-[#25D366] text-white hover:bg-[#1fb658] ${size}`}>
        <Icon name="whatsapp" className="h-4 w-4" /> Enviar por WhatsApp
      </a>
      {!compact && (
        <a href={url} target="_blank" rel="noopener noreferrer" className={`btn-suave ${size}`}>
          <ExternalLink className="h-4 w-4" /> Abrir
        </a>
      )}
    </div>
  );
}
