import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, ShieldCheck, Star, Truck } from "lucide-react";
import { getProduct } from "@/lib/api";
import { FavoriteButton } from "@/components/site/FavoriteButton";
import { StockAlertForm } from "@/components/site/StockAlertForm";
import { whatsappLink } from "@/lib/whatsapp";
import { JsonLd } from "@/components/site/JsonLd";
import { absoluteUrl } from "@/lib/seo";
import { site } from "@/lib/site";
import { getDict } from "@/lib/i18n-server";
import { fmt } from "@/lib/i18n";
import { categoryName, productDescription, productName } from "@/lib/catalog-i18n";
import { formatTND, stockText } from "@/lib/format";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductGallery, ProductPurchase, ProductTabs } from "@/components/site/ProductDetail";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const data = await getProduct(slug);
  if (!data) return { title: "Produit introuvable", robots: { index: false } };
  const { product } = data;
  const description = product.short || product.description.slice(0, 160);
  // WhatsApp/Facebook n'affichent pas les SVG (visuels provisoires) : on garde alors l'image de partage du site.
  const photo = /\.svg$/i.test(product.image) ? [] : [{ url: product.image, alt: product.name }];
  return {
    title: product.name,
    description,
    alternates: { canonical: `/produits/${product.slug}` },
    openGraph: { type: "website", title: product.name, description, url: `/produits/${product.slug}`, images: photo },
    twitter: { card: "summary_large_image", title: product.name, description, images: photo.map((i) => i.url) },
  };
}

export default async function ProductPage({ params }: Props) {
  const data = await getProduct((await params).slug);
  if (!data) notFound();
  const { product, related } = data;
  const { t, lang } = await getDict();
  const pName = productName(lang, product.slug, product.name);
  const pDesc = productDescription(lang, product);

  const availability = product.stock === "ON_ORDER" ? "https://schema.org/BackOrder" : product.stock === "LOW" ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product", name: product.name, description: product.description, sku: product.reference, image: absoluteUrl(product.image),
        brand: { "@type": "Brand", name: product.brand }, category: product.categoryName,
        offers: { "@type": "Offer", url: absoluteUrl(`/produits/${product.slug}`), priceCurrency: "TND", price: product.price.toFixed(3), availability, itemCondition: "https://schema.org/NewCondition", seller: { "@type": "Organization", name: site.name } },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: product.categoryName, item: absoluteUrl(`/produits?category=${product.category}`) },
          { "@type": "ListItem", position: 3, name: product.name, item: absoluteUrl(`/produits/${product.slug}`) },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />
      <nav className="text-sm text-muted-foreground"><Link href="/" className="hover:text-primary">{t.breadcrumbHome}</Link> / <Link href={`/produits?category=${product.category}`} className="hover:text-primary">{categoryName(lang, product.category, product.categoryName)}</Link> / <span className="text-foreground">{pName}</span></nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <ProductGallery image={product.image} name={pName} />
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-accent">{product.brand}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{pName}</h1>
          {product.rating > 0 && <div className="mt-3 flex items-center gap-1 text-sm text-muted-foreground"><Star className="size-4 fill-current text-coral" />{product.rating} / 5</div>}
          <div className="mt-6 flex items-end gap-3"><p className="text-3xl font-extrabold text-primary">{formatTND(product.price)}</p>{product.oldPrice && <p className="pb-1 text-muted-foreground line-through">{formatTND(product.oldPrice)}</p>}</div>
          <p className="mt-1 text-xs text-muted-foreground">{t.priceIncl}</p>
          <p className="mt-6 leading-relaxed text-muted-foreground">{pDesc}</p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-bold text-primary"><span className={`size-2 rounded-full ${product.stock === "ON_ORDER" ? "bg-coral" : "bg-accent"}`} />{stockText(t, product.stock)}</p>
          <ProductPurchase product={product} />
          {product.stock === "ON_ORDER" && <StockAlertForm slug={product.slug} />}
          <div className="mt-4 flex items-center gap-2 text-sm font-semibold"><FavoriteButton slug={product.slug} name={pName} className="border border-border" /><span className="text-muted-foreground">{t.favAdd}</span></div>
          <a href={whatsappLink(`Bonjour, je souhaite des informations sur « ${product.name} » (réf. ${product.reference}).`)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">
            <MessageCircle className="size-4" />{t.askWhatsapp}
          </a>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="flex gap-3 rounded-2xl border border-border bg-card p-4 text-sm"><Truck className="size-5 shrink-0 text-accent" /><span>{t.deliveryNote}</span></div>
            <div className="flex gap-3 rounded-2xl border border-border bg-card p-4 text-sm"><ShieldCheck className="size-5 shrink-0 text-accent" /><span>{fmt(t.refLabel, { ref: product.reference })}</span></div>
          </div>
        </div>
      </div>
      <ProductTabs product={product} />
      {related.length > 0 && (
        <section className="mt-20"><h2 className="text-2xl font-extrabold">{t.related}</h2><div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div></section>
      )}
    </div>
  );
}
