import Link from "next/link";
import { Accessibility, Armchair, ArrowRight, BadgeCheck, Headset, HardHat, Package, Stethoscope, Store, Truck, type LucideIcon } from "lucide-react";
import { getBrands, getCategories, getProducts } from "@/lib/api";
import { HeroSearch } from "@/components/site/HeroSearch";
import { VideoBand } from "@/components/site/VideoBand";
import { HeroShowcase } from "@/components/site/HeroShowcase";
import { ProductCard } from "@/components/site/ProductCard";

const catIcons: Record<string, LucideIcon> = { diagnostic: Stethoscope, mobilier: Armchair, mobilite: Accessibility, consommables: Package, protection: HardHat };

const reasons: [LucideIcon, string, string][] = [
  [BadgeCheck, "Sélection soignée", "Un catalogue ciblé de matériel médical courant, avec fiches détaillées."],
  [Truck, "Livraison rapide", "24 à 72 h partout en Tunisie, offerte dès 300 DT."],
  [Store, "Retrait en agence", "Récupérez votre commande gratuitement à Tunis."],
  [Headset, "Une équipe à l'écoute", "Une question sur un produit ? Écrivez-nous ou appelez-nous du lundi au samedi."],
];

export default async function HomePage() {
  const [categories, featured, brands] = await Promise.all([
    getCategories(),
    getProducts({ featured: true, limit: 4 }),
    getBrands(),
  ]);

  return (
    <>
      <section className="relative overflow-hidden bg-hero">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-card/80 px-3 py-1 text-xs font-semibold text-primary"><span className="size-2 rounded-full bg-accent" />Boutique de démonstration · Tunisie</span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Le matériel médical <span className="bg-brand bg-clip-text text-transparent">de confiance</span>, livré chez vous.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">Équipements de diagnostic, mobilier, aides à la mobilité et consommables — pour les cabinets, cliniques et familles.</p>
            <HeroSearch />
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/produits" className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-bold text-primary-foreground shadow-soft transition hover:bg-primary/90">Explorer nos produits <ArrowRight className="size-4" /></Link>
              <a href="#categories" className="inline-flex items-center rounded-full border border-border bg-card px-7 py-3.5 font-bold text-foreground transition hover:border-primary hover:text-primary">Voir les catégories</a>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6">
              {[["24–72 h", "Livraison en Tunisie"], ["300 DT", "Livraison offerte dès"], ["8 DT", "Sinon, frais de livraison"]].map(([v, l]) => (
                <div key={l}><dt className="text-2xl font-extrabold text-primary">{v}</dt><dd className="text-xs text-muted-foreground">{l}</dd></div>
              ))}
            </dl>
          </div>
          <HeroShowcase products={featured} />
        </div>
      </section>

      <VideoBand />

      <section id="categories" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm font-bold uppercase tracking-widest text-accent">Catégories</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight">Tout pour le soin, au même endroit</h2></div>
          <Link href="/produits" className="inline-flex items-center gap-1 text-sm font-bold text-primary transition-all hover:gap-2">Tout le catalogue <ArrowRight className="size-4" /></Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c) => {
            const Icon = catIcons[c.slug] ?? Package;
            return (
              <Link key={c.slug} href={`/produits?category=${c.slug}`} className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-1 hover:border-accent hover:shadow-soft">
                <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary transition group-hover:bg-accent group-hover:text-accent-foreground"><Icon className="size-5" /></span>
                <h3 className="mt-4 font-bold leading-snug">{c.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{c.description}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt="" loading="lazy" className="mt-4 h-28 w-full object-contain transition duration-500 group-hover:scale-110" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-widest text-accent">Sélection</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Produits phares</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand px-8 py-12 text-primary-foreground sm:px-14">
          <div className="absolute -right-16 -top-16 size-64 rounded-full bg-coral/40 blur-3xl" />
          <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <span className="rounded-full bg-coral px-3 py-1 text-xs font-bold text-coral-foreground">Livraison offerte</span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Livraison offerte dès 300 DT</h2>
              <p className="mt-3 max-w-xl text-primary-foreground/80">Pour toute commande à partir de 300 DT, les frais de livraison vous sont offerts. Le retrait en agence est toujours gratuit.</p>
            </div>
            <Link href="/produits" className="inline-flex items-center justify-center gap-2 rounded-full bg-card px-7 py-3.5 font-bold text-primary transition hover:bg-secondary">Voir le catalogue <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="text-center"><p className="text-sm font-bold uppercase tracking-widest text-accent">Nos engagements</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight">Simple, clair et transparent</h2></div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map(([Icon, title, text]) => (
            <div key={title} className="rounded-2xl border border-border bg-card p-6 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-primary"><Icon className="size-6" /></span>
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {brands.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
          <p className="text-center text-sm font-bold uppercase tracking-widest text-accent">Marques du catalogue</p>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {brands.map((b) => (
              <Link key={b} href={`/produits?brand=${encodeURIComponent(b)}`} className="grid h-20 place-items-center rounded-2xl border border-border bg-card text-lg font-extrabold tracking-tight text-muted-foreground transition hover:-translate-y-0.5 hover:border-accent hover:text-primary hover:shadow-soft">{b}</Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
