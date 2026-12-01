'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/** El carrito guarda solo referencias; los precios se recalculan en el servidor al pagar. */
export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  providerPrice: number;
  fixedPrice?: number | null;
  quantity: number;
}

interface CartCtx {
  items: CartItem[];
  count: number;
  ready: boolean;
  add: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  lastAdded: string | null;
}

const Ctx = createContext<CartCtx | null>(null);
const KEY = 'ericka-carrito-v1';
const MAX_QTY = 20;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw) as CartItem[]);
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

  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(() => setLastAdded(null), 2500);
    return () => clearTimeout(t);
  }, [lastAdded]);

  const add = useCallback((item: Omit<CartItem, 'quantity'>, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((p) => p.productId === item.productId);
      if (found) return prev.map((p) => (p.productId === item.productId ? { ...p, ...item, quantity: Math.min(MAX_QTY, p.quantity + qty) } : p));
      return [...prev, { ...item, quantity: Math.min(MAX_QTY, qty) }];
    });
    setLastAdded(item.name);
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setItems((prev) =>
      qty <= 0 ? prev.filter((p) => p.productId !== productId) : prev.map((p) => (p.productId === productId ? { ...p, quantity: Math.min(MAX_QTY, qty) } : p)),
    );
  }, []);

  const remove = useCallback((productId: string) => setItems((prev) => prev.filter((p) => p.productId !== productId)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, count: items.reduce((n, i) => n + i.quantity, 0), ready, add, setQty, remove, clear, lastAdded }),
    [items, ready, add, setQty, remove, clear, lastAdded],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}
