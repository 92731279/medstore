import type { Metadata } from "next";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { getBrands, getCategories, getProducts } from "@/lib/api";
import { getDict } from "@/lib/i18n-server";
import { plural } from "@/lib/i18n";
import { categoryDescription, categoryName } from "@/lib/catalog-i18n";
import { ProductCard } from "@/components/site/ProductCard";
import { CatalogueSidebar, CatalogueToolbar, ResetFiltersButton } from "@/components/site/CatalogueControls";

type SP = { q?: string; category?: string; brand?: string; sort?: string; inStock?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const sp = await searchParams;
  const category = sp.category ? (await getCategories().catch(() => [])).find((c) => c.slug === sp.category) : undefined;
  // Recherches et filtres : utiles pour le visiteur, mais pas à indexer (contenu dupliqué).
  const filtered = !!(sp.q || sp.brand || sp.sort || sp.inStock);
  return {
    title: category ? category.name : "Catalogue",
    description: category
      ? `${category.name} : ${category.description}. Livraison en Tunisie, paiement à la livraison.`
      : "Parcourez notre catalogue de matériel médical : diagnostic, mobilier, mobilité, consommables et protection.",
    alternates: { canonical: category ? `/produits?category=${category.slug}` : "/produits" },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}


export default async function CataloguePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const { t, lang } = await getDict();
  const [categories, brands, list] = await Promise.all([
    getCategories(),
    getBrands(),
    getProducts({ q: sp.q, category: sp.category, brand: sp.brand, sort: sp.sort, inStock: sp.inStock === "1" }),
  ]);
  const current = categories.find((c) => c.slug === sp.category);
  const total = categories.reduce((s, c) => s + c.productCount, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted-foreground"><Link href="/" className="hover:text-primary">{t.breadcrumbHome}</Link> / <span className="text-foreground">{t.breadcrumbCatalogue}</span></nav>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{current ? categoryName(lang, current.slug, current.name) : t.allProducts}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{current ? categoryDescription(lang, current) : t.catalogueSub}</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <CatalogueSidebar categories={categories} brands={brands} total={total} />
        <div>
          <CatalogueToolbar />
          <p className="mt-4 text-sm text-muted-foreground">{plural(t.productsOne, t.productsMany, list.length)}</p>
          {list.length ? (
            <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-primary"><PackageSearch className="size-6" /></span>
              <p className="mt-4 font-bold">{t.noResultTitle}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t.noResultText}</p>
              <ResetFiltersButton />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
