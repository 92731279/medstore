import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/api";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([getCategories().catch(() => []), getProducts({}).catch(() => [])]);
  const fixed = ["/", "/produits", "/livraison", "/contact", "/mentions-legales", "/conditions-generales-de-vente", "/confidentialite"];
  return [
    ...fixed.map((p) => ({ url: absoluteUrl(p), changeFrequency: p === "/" || p === "/produits" ? ("daily" as const) : ("monthly" as const), priority: p === "/" ? 1 : p === "/produits" ? 0.9 : 0.4 })),
    ...categories.map((c) => ({ url: absoluteUrl(`/produits?category=${c.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: absoluteUrl(`/produits/${p.slug}`), changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
