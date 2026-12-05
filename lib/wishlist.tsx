'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/** Lista de deseos local (en el navegador). Al compartir se guarda en el servidor con un código. */
export interface WishItem {
  productId: string;
  slug: string;
  name: string;
  image: string | null;
}

interface WishCtx {
  items: WishItem[];
  ready: boolean;
  has: (productId: string) => boolean;
  toggle: (item: WishItem) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const Ctx = createContext<WishCtx | null>(null);
const KEY = 'ericka-deseos-v1';
const MAX = 60;

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setItems((JSON.parse(raw) as WishItem[]).slice(0, MAX));
    } catch {
      /* almacenamiento no disponible */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* ignorar */
    }
  }, [items, ready]);

  const has = useCallback((id: string) => items.some((i) => i.productId === id), [items]);
  const toggle = useCallback(
    (item: WishItem) =>
      setItems((prev) => (prev.some((i) => i.productId === item.productId) ? prev.filter((i) => i.productId !== item.productId) : [...prev, item].slice(0, MAX))),
    [],
  );
  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.productId !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({ items, ready, has, toggle, remove, clear }), [items, ready, has, toggle, remove, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWishlist() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useWishlist debe usarse dentro de WishlistProvider');
  return ctx;
}
