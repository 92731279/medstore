"use client";
import Link from "next/link";
import { Banknote, Loader2, Store, Truck } from "lucide-react";
import { useActionState, useState } from "react";
import { placeOrder, type OrderFormState } from "@/app/actions";
import { useCart } from "@/lib/cart";
import { formatTND } from "@/lib/format";
import { site } from "@/lib/site";

const field = "mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-4 text-sm outline-hidden focus:border-ring focus:ring-3 focus:ring-ring/20";

export default function CheckoutPage() {
  const { lines, subtotal, ready, deliveryFee } = useCart();
  const [mode, setMode] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [state, action, pending] = useActionState<OrderFormState, FormData>(placeOrder, {});
  const fee = deliveryFee(subtotal, mode);
  const v = state.values ?? {};

  if (!ready) return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6"><div className="h-9 w-72 animate-pulse rounded-lg bg-muted" /></div>;
  if (!lines.length)
    return <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-2xl font-extrabold">Votre panier est vide</h1><Link href="/produits" className="mt-4 inline-block font-bold text-primary">Explorer nos produits</Link></div>;

  // Only slugs and quantities are sent: the server looks up prices itself.
  const items = JSON.stringify(lines.map((l) => ({ slug: l.product.slug, quantity: l.qty })));

  return (
    <form action={action} className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_380px]">
      <input type="hidden" name="items" value={items} />
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Finaliser la commande</h1>
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-extrabold">1. Vos informations</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Prénom<input name="prenom" defaultValue={v.prenom} required maxLength={60} autoComplete="given-name" className={field} /></label>
            <label className="text-sm font-semibold">Nom<input name="nom" defaultValue={v.nom} required maxLength={60} autoComplete="family-name" className={field} /></label>
            <label className="text-sm font-semibold">Téléphone<input name="tel" defaultValue={v.tel} type="tel" required autoComplete="tel" placeholder="+216 20 123 456" className={field} /></label>
            <label className="text-sm font-semibold">E-mail<input name="email" defaultValue={v.email} type="email" required autoComplete="email" className={field} /></label>
          </div>
        </section>
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-extrabold">2. Mode de réception</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {([["DELIVERY", Truck, "Livraison à domicile", "24–72 h · frais selon le montant"], ["PICKUP", Store, "Retrait en agence", `${site.city}, Tunis · Gratuit`]] as const).map(([id, Icon, t, d]) => (
              <label key={id} className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition ${mode === id ? "border-primary bg-secondary/60" : "border-border hover:border-accent"}`}>
                <input type="radio" name="mode" value={id} checked={mode === id} onChange={() => setMode(id)} className="sr-only" />
                <Icon className="size-6 shrink-0 text-primary" /><span><span className="block font-bold">{t}</span><span className="text-xs text-muted-foreground">{d}</span></span>
              </label>
            ))}
          </div>
          {mode === "DELIVERY" ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_140px_1fr]">
              <label className="text-sm font-semibold sm:col-span-3">Adresse<input name="adresse" defaultValue={v.adresse} required maxLength={200} autoComplete="street-address" className={field} /></label>
              <label className="text-sm font-semibold sm:col-span-2">Ville<input name="ville" defaultValue={v.ville} required maxLength={80} autoComplete="address-level2" className={field} /></label>
              <label className="text-sm font-semibold">Code postal<input name="cp" defaultValue={v.cp} required maxLength={10} autoComplete="postal-code" className={field} /></label>
            </div>
          ) : (
            <p className="mt-5 rounded-xl bg-secondary p-4 text-sm">{site.pickupLabel}</p>
          )}
        </section>
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-extrabold">3. Paiement</h2>
          <div className="mt-4 flex gap-3 rounded-2xl border-2 border-primary bg-secondary/60 p-4"><Banknote className="size-6 shrink-0 text-primary" /><span><span className="block font-bold">Paiement à la livraison</span><span className="text-xs text-muted-foreground">Réglez en espèces à la réception ou au retrait.</span></span></div>
        </section>
      </div>
      <aside className="h-fit rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-32 lg:mt-14">
        <h2 className="text-lg font-extrabold">Votre commande</h2>
        <ul className="mt-4 space-y-3">
          {lines.map(({ product: p, qty }) => (
            <li key={p.slug} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 text-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt="" className="size-12 rounded-lg bg-muted/40 object-contain p-1" /><span className="truncate">{qty} × {p.name}</span><span className="font-semibold">{formatTND(p.price * qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Sous-total</dt><dd>{formatTND(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">{mode === "PICKUP" ? "Retrait" : "Livraison"}</dt><dd>{fee ? formatTND(fee) : "Gratuit"}</dd></div>
          <div className="flex justify-between pt-2 text-base"><dt className="font-bold">Total</dt><dd className="font-extrabold text-primary">{formatTND(subtotal + fee)}</dd></div>
        </dl>
        <label className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <input type="checkbox" name="cgv" required className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]" />
          <span>J&apos;ai lu et j&apos;accepte les <Link href="/conditions-generales-de-vente" target="_blank" className="font-semibold text-primary underline">conditions générales de vente</Link> et la <Link href="/confidentialite" target="_blank" className="font-semibold text-primary underline">politique de confidentialité</Link>.</span>
        </label>
        {state.error && <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">{state.error}</p>}
        <button type="submit" disabled={pending} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 font-bold text-primary-foreground shadow-soft hover:bg-primary/90 disabled:opacity-60">
          {pending && <Loader2 className="size-4 animate-spin" />}Confirmer la commande
        </button>
      </aside>
    </form>
  );
}
