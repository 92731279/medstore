"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShoppingCart, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "./Logo";
import { useCart } from "@/lib/cart";
import { formatTND } from "@/lib/format";
import type { ShopSettings } from "@/lib/types";

const nav = [
  { href: "/", label: "Accueil", exact: true },
  { href: "/produits", label: "Catalogue", exact: false },
];

export function SiteHeader({ settings }: { settings: ShopSettings }) {
  const { count, ready, openDrawer, bump } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/produits?q=${encodeURIComponent(q.trim())}` : "/produits");
    setOpen(false);
  };
  const active = (n: (typeof nav)[number]) => (n.exact ? pathname === n.href : pathname.startsWith(n.href));

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-lg">
      <div className="bg-primary text-primary-foreground">
        <p className="mx-auto max-w-7xl px-4 py-1.5 text-center text-xs font-medium sm:px-6">Livraison offerte dès {formatTND(settings.freeDeliveryFrom).replace(",000", "")} partout en Tunisie · Paiement à la livraison</p>
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:gap-8">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm font-semibold text-foreground/80 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={`transition-colors hover:text-primary ${active(n) ? "text-primary" : ""}`}>{n.label}</Link>
          ))}
          <Link href="/contact" className="transition-colors hover:text-primary">Contact</Link>
        </nav>
        <form onSubmit={submit} className="relative ml-auto hidden max-w-sm flex-1 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit…" aria-label="Rechercher" className="h-10 w-full rounded-full border border-input bg-muted/60 pl-9 pr-4 text-sm outline-hidden transition focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/20" />
        </form>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button id="cart-icon" type="button" onClick={openDrawer} aria-label={`Ouvrir le panier (${count} article${count > 1 ? "s" : ""})`} className="relative grid size-10 place-items-center rounded-full text-foreground/80 hover:bg-muted">
            <span key={`bump-${bump}`} className={bump ? "animate-[cart-bump_.5s_ease]" : ""}><ShoppingCart className="size-5" /></span>
            {ready && count > 0 && <span key={`count-${count}`} className="absolute -right-0.5 -top-0.5 grid min-w-5 animate-[pop_.35s_ease] place-items-center rounded-full bg-coral px-1 text-[11px] font-bold text-coral-foreground">{count}</span>}
          </button>
          <button aria-label="Menu" onClick={() => setOpen((o) => !o)} className="grid size-10 place-items-center rounded-full hover:bg-muted lg:hidden">{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border px-4 pb-4 lg:hidden">
          <form onSubmit={submit} className="relative mt-3 md:hidden">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit…" aria-label="Rechercher" className="h-10 w-full rounded-full border border-input bg-muted/60 pl-9 pr-4 text-sm outline-hidden" />
          </form>
          <nav className="mt-3 grid gap-1 text-sm font-semibold">
            {nav.map((n) => <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-muted">{n.label}</Link>)}
            <Link href="/contact" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-muted">Contact</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
