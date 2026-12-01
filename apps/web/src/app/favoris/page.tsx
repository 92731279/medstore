"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { favoriteProducts } from "@/app/actions";
import { ProductCard } from "@/components/site/ProductCard";
import { useFavorites } from "@/lib/favorites";
import type { Product } from "@/lib/types";

export default function FavoritesPage() {
  const { slugs } = useFavorites();
  const [products, setProducts] = useState<Product[] | null>(null);
  const key = slugs.join(",");

  useEffect(() => {
    let stale = false;
    favoriteProducts(key ? key.split(",") : []).then((p) => { if (!stale) setProducts(p); }).catch(() => { if (!stale) setProducts([]); });
    return () => { stale = true; };
  }, [key]);

  // Garde l'ordre des favoris (le plus récent d'abord) et ignore les produits retirés du catalogue.
  const list = products ? slugs.flatMap((s) => products.find((p) => p.slug === s) ?? []) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Mes favoris</h1>
      {list === null ? <div className="mt-8 h-40 animate-pulse rounded-2xl bg-muted" /> : list.length === 0 ? (
        <div className="mx-auto max-w-md py-20 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-secondary text-primary"><Heart className="size-7" /></span>
          <p className="mt-6 text-muted-foreground">Touchez le cœur d&apos;un produit pour le retrouver ici. Vos favoris sont gardés sur cet appareil.</p>
          <Link href="/produits" className="mt-6 inline-flex rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground">Explorer le catalogue</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
      )}
    </div>
  );
}
