"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { syncCart } from "@/app/actions";
import type { Product, ShopSettings } from "./types";

export type CartProduct = Pick<Product, "slug" | "name" | "brand" | "price" | "image">;
export type CartLine = { product: CartProduct; qty: number };

type CartCtx = {
  lines: CartLine[]; count: number; subtotal: number; ready: boolean; settings: ShopSettings;
  add: (p: CartProduct, qty?: number) => void; setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void; clear: () => void;
  deliveryFee: (subtotal: number, mode: "DELIVERY" | "PICKUP") => number;
  drawerOpen: boolean; openDrawer: () => void; closeDrawer: () => void;
  bump: number; notifyAdded: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "medstore-cart-v2";
const snap = ({ slug, name, brand, price, image }: CartProduct): CartProduct => ({ slug, name, brand, price, image });

export function CartProvider({ children, settings }: { children: ReactNode; settings: ShopSettings }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const synced = useRef(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bump, setBump] = useState(0);

  // Load from localStorage after mount (avoids SSR hydration mismatch).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) setLines(parsed.filter((l) => l?.product?.slug && l.qty > 0));
      }
    } catch { /* corrupted storage: start empty */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  // Once per page load, refresh prices and drop products that no longer exist.
  useEffect(() => {
    if (!ready || synced.current || !lines.length) return;
    synced.current = true;
    syncCart(lines.map((l) => l.product.slug))
      .then((fresh) => {
        const bySlug = new Map(fresh.map((p) => [p.slug, p]));
        setLines((cur) => cur.flatMap((l) => (bySlug.has(l.product.slug) ? [{ ...l, product: bySlug.get(l.product.slug)! }] : [])));
      })
      .catch(() => { /* offline: keep local snapshot, the server recomputes prices on order */ });
  }, [ready, lines]);

  const add = useCallback((p: CartProduct, qty = 1) => {
    setLines((cur) => {
      const i = cur.findIndex((l) => l.product.slug === p.slug);
      if (i === -1) return [...cur, { product: snap(p), qty }];
      return cur.map((l, j) => (j === i ? { product: snap(p), qty: Math.min(99, l.qty + qty) } : l));
    });
  }, []);
  const setQty = useCallback((slug: string, qty: number) =>
    setLines((cur) => cur.map((l) => (l.product.slug === slug ? { ...l, qty: Math.min(99, Math.max(1, qty)) } : l))), []);
  const remove = useCallback((slug: string) => setLines((cur) => cur.filter((l) => l.product.slug !== slug)), []);
  const clear = useCallback(() => setLines([]), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  // Appelé quand l'animation d'ajout arrive sur l'icône : rebond de l'icône + ouverture du tiroir.
  const notifyAdded = useCallback(() => { setBump((b) => b + 1); setDrawerOpen(true); }, []);

  const value = useMemo<CartCtx>(() => ({
    lines, ready, settings, add, setQty, remove, clear,
    drawerOpen, openDrawer, closeDrawer, bump, notifyAdded,
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + l.qty * l.product.price, 0),
    deliveryFee: (subtotal, mode) => (mode === "PICKUP" || subtotal >= settings.freeDeliveryFrom ? 0 : settings.deliveryFee),
  }), [lines, ready, settings, add, setQty, remove, clear, drawerOpen, openDrawer, closeDrawer, bump, notifyAdded]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
