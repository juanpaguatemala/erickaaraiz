'use client';

import Link from 'next/link';
import { useEffect, useState, useTransition } from 'react';
import { Check, Copy, Heart, Link2, Mail, MessageCircle, X } from 'lucide-react';
import { createWishlist, getWishProducts, type WishProduct } from '@/app/actions';
import { ProductImage } from '@/components/ProductCard';
import { formatGTQ } from '@/lib/format';
import { AVAILABILITY_LABEL } from '@/lib/types';
import { useWishlist } from '@/lib/wishlist';
import { SITE_ORIGIN } from '@/lib/site-origin';

const LINK_KEY = 'ericka-deseos-enlace-v1';

export function shareTexts(name: string, url: string) {
  const text = `¡Hola! Te comparto mi lista de deseos de la tienda de Ericka: «${name}». Aquí puedes verla y regalarme algo: ${url}`;
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(text)}`,
    email: `mailto:?subject=${encodeURIComponent(`Mi lista de deseos: ${name}`)}&body=${encodeURIComponent(text)}`,
  };
}

export function ShareButtons({ name, url }: { name: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const { whatsapp, email } = shareTexts(name, url);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copia el enlace:', url);
    }
  };
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-primario gap-2 px-4 py-3 text-[15px]">
        <MessageCircle className="h-4 w-4" /> Enviar por WhatsApp
      </a>
      <a href={email} className="btn-suave gap-2 px-4 py-3 text-[15px]">
        <Mail className="h-4 w-4" /> Enviar por correo
      </a>
      <button type="button" onClick={copy} className="btn-suave gap-2 px-4 py-3 text-[15px]">
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Enlace copiado' : 'Copiar enlace'}
      </button>
    </div>
  );
}

export function WishlistView() {
  const { items, ready, remove } = useWishlist();
  const [products, setProducts] = useState<WishProduct[] | null>(null);
  const [name, setName] = useState('');
  const [link, setLink] = useState<{ code: string; name: string; ids: string } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const idsKey = items.map((i) => i.productId).join(',');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LINK_KEY);
      if (saved) {
        const v = JSON.parse(saved);
        setLink(v);
        setName(v.name ?? '');
      }
    } catch {
      /* ignorar */
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!idsKey) return setProducts([]);
    let alive = true;
    getWishProducts(idsKey.split(',')).then((p) => alive && setProducts(p));
    return () => {
      alive = false;
    };
  }, [idsKey, ready]);

  const outdated = link && link.ids !== idsKey;
  const url = link ? `${SITE_ORIGIN}/lista/${link.code}` : '';

  const create = () => {
    setMessage(null);
    start(async () => {
      const res = await createWishlist({ name: name.trim() || 'Mi lista de deseos', productIds: idsKey.split(',').filter(Boolean) });
      if (!res.ok) return setMessage(res.message);
      const v = { code: res.code, name: name.trim() || 'Mi lista de deseos', ids: idsKey };
      setLink(v);
      try {
        window.localStorage.setItem(LINK_KEY, JSON.stringify(v));
      } catch {
        /* ignorar */
      }
    });
  };

  if (!ready || products === null) return <p className="text-tinta-700">Cargando tu lista…</p>;

  if (!items.length) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-10 text-center shadow-tarjeta">
        <Heart className="mx-auto h-10 w-10 text-rosa-400" strokeWidth={1.25} />
        <p className="mt-4 font-serif text-[26px] text-ciruela-800">Tu lista está vacía</p>
        <p className="mt-2 text-tinta-700">En la tienda, toca el corazón de los productos que te gustaría recibir. Después vuelve aquí para compartir tu lista.</p>
        <Link href="/tienda" className="btn-primario mt-6">Ir a la tienda</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <ul className="grid gap-3">
        {items.map((it) => {
          const p = products.find((x) => x.id === it.productId);
          return (
            <li key={it.productId} className="flex items-center gap-4 rounded-2xl bg-white p-3 shadow-tarjeta">
              <Link href={`/tienda/${it.slug}`} className="shrink-0 overflow-hidden rounded-xl bg-rosa-100">
                <ProductImage src={p?.image ?? it.image} alt="" className="h-20 w-20" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/tienda/${it.slug}`} className="line-clamp-2 font-medium text-ciruela-800 hover:text-rosa-700">{p?.name ?? it.name}</Link>
                {p ? (
                  <p className="mt-1 text-[15px]">
                    <span className="font-serif text-[19px] text-ciruela-700">{formatGTQ(p.price)}</span>
                    <span className="ml-2 text-[13px] text-tinta-700/80">{AVAILABILITY_LABEL[p.availability as keyof typeof AVAILABILITY_LABEL]}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-[14px] text-rosa-700">Ya no está disponible</p>
                )}
              </div>
              <button type="button" onClick={() => remove(it.productId)} aria-label={`Quitar ${it.name} de la lista`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-tinta-700 hover:bg-rosa-50">
                <X className="h-5 w-5" />
              </button>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit rounded-3xl bg-white p-6 shadow-tarjeta sm:p-8 lg:sticky lg:top-24">
        <h2 className="text-[26px]">Compártela</h2>
        <p className="mt-2 text-[15px] text-tinta-700">Crea un enlace para que tu familia y amigos vean tu lista y te regalen lo que te gusta.</p>
        <label htmlFor="wish-name" className="etiqueta mt-5">Nombre de tu lista</label>
        <input id="wish-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Ej.: Lista de Ana – Navidad" className="campo" />
        {message && <p role="alert" className="mt-4 rounded-xl bg-rosa-50 px-4 py-3 text-[15px] text-rosa-700">{message}</p>}

        {link && !outdated ? (
          <div className="mt-6 grid gap-3">
            <p className="flex items-center gap-2 break-all rounded-xl bg-rosa-50 px-3 py-2.5 text-[14px] text-ciruela-800">
              <Link2 className="h-4 w-4 shrink-0" /> {url}
            </p>
            <ShareButtons name={link.name} url={url} />
            <button type="button" onClick={create} disabled={pending} className="mt-1 text-[14px] text-rosa-700 underline underline-offset-4">
              {pending ? 'Creando…' : 'Crear un enlace nuevo con otro nombre'}
            </button>
          </div>
        ) : (
          <>
            {outdated && <p className="mt-4 text-[14px] text-tinta-700">Cambiaste tu lista. Crea un enlace nuevo para compartir la versión actual.</p>}
            <button type="button" onClick={create} disabled={pending} className="btn-primario mt-6 w-full">
              {pending ? 'Creando enlace…' : 'Crear enlace para compartir'}
            </button>
          </>
        )}
      </aside>
    </div>
  );
}
