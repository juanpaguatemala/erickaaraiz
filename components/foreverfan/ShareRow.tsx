'use client';

import { useState } from 'react';
import { Check, Link2, MessageCircle, Share2 } from 'lucide-react';

/** Compartir por WhatsApp, Facebook o copiar el enlace. */
export function ShareRow({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => (typeof window === 'undefined' ? path : `${window.location.origin}${path}`);
  const open = (href: string) => window.open(href, '_blank', 'noopener,noreferrer');
  const btn = 'inline-flex items-center gap-2 rounded-full border border-rosa-200 bg-white px-4 py-2 text-[14px] text-ciruela-700 hover:border-rosa-400';
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={btn} onClick={() => open(`https://wa.me/?text=${encodeURIComponent(`${title} ${url()}`)}`)}>
        <MessageCircle className="h-4 w-4" /> WhatsApp
      </button>
      <button type="button" className={btn} onClick={() => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`)}>
        <Share2 className="h-4 w-4" /> Facebook
      </button>
      <button
        type="button"
        className={btn}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url());
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            window.prompt('Copia el enlace:', url());
          }
        }}
      >
        {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />} {copied ? 'Copiado' : 'Copiar enlace'}
      </button>
    </div>
  );
}
