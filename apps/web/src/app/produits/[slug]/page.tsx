import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, ShieldCheck, Star, Truck } from "lucide-react";
import { getProduct } from "@/lib/api";
import { FavoriteButton } from "@/components/site/FavoriteButton";
import { StockAlertForm } from "@/components/site/StockAlertForm";
import { whatsappLink } from "@/lib/whatsapp";
import { formatTND, stockLabel } from "@/lib/format";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductGallery, ProductPurchase, ProductTabs } from "@/components/site/ProductDetail";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getProduct((await params).slug);
  if (!data) return { title: "Produit introuvable", robots: { index: false } };
  return { title: data.product.name, description: data.product.short, openGraph: { title: data.product.name, description: data.product.short, type: "website" } };
}

export default async function ProductPage({ params }: Props) {
  const data = await getProduct((await params).slug);
  if (!data) notFound();
  const { product, related } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted-foreground"><Link href="/" className="hover:text-primary">Accueil</Link> / <Link href={`/produits?category=${product.category}`} className="hover:text-primary">{product.categoryName}</Link> / <span className="text-foreground">{product.name}</span></nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <ProductGallery image={product.image} name={product.name} />
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-accent">{product.brand}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{product.name}</h1>
          {product.rating > 0 && <div className="mt-3 flex items-center gap-1 text-sm text-muted-foreground"><Star className="size-4 fill-current text-coral" />{product.rating} / 5</div>}
          <div className="mt-6 flex items-end gap-3"><p className="text-3xl font-extrabold text-primary">{formatTND(product.price)}</p>{product.oldPrice && <p className="pb-1 text-muted-foreground line-through">{formatTND(product.oldPrice)}</p>}</div>
          <p className="mt-1 text-xs text-muted-foreground">TTC · TVA incluse</p>
          <p className="mt-6 leading-relaxed text-muted-foreground">{product.description}</p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-bold text-primary"><span className={`size-2 rounded-full ${product.stock === "ON_ORDER" ? "bg-coral" : "bg-accent"}`} />{stockLabel[product.stock]}</p>
          <ProductPurchase product={product} />
          {product.stock === "ON_ORDER" && <StockAlertForm slug={product.slug} />}
          <div className="mt-4 flex items-center gap-2 text-sm font-semibold"><FavoriteButton slug={product.slug} name={product.name} className="border border-border" /><span className="text-muted-foreground">Ajouter aux favoris</span></div>
          <a href={whatsappLink(`Bonjour, je souhaite des informations sur « ${product.name} » (réf. ${product.reference}).`)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">
            <MessageCircle className="size-4" />Une question ? Demander sur WhatsApp
          </a>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="flex gap-3 rounded-2xl border border-border bg-card p-4 text-sm"><Truck className="size-5 shrink-0 text-accent" /><span>Livraison 24–72 h ou retrait gratuit à Tunis</span></div>
            <div className="flex gap-3 rounded-2xl border border-border bg-card p-4 text-sm"><ShieldCheck className="size-5 shrink-0 text-accent" /><span>Réf. {product.reference}</span></div>
          </div>
        </div>
      </div>
      <ProductTabs product={product} />
      {related.length > 0 && (
        <section className="mt-20"><h2 className="text-2xl font-extrabold">Produits similaires</h2><div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div></section>
      )}
    </div>
  );
}
