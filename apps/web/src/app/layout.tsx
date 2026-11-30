import type { Metadata } from "next";
import { Toaster } from "sonner";
import { CartProvider } from "@/lib/cart";
import { getCategories, getSettings } from "@/lib/api";
import { site } from "@/lib/site";
import { SiteHeader } from "@/components/site/SiteHeader";
import { DemoBanner } from "@/components/site/DemoBanner";
import { CookieNotice } from "@/components/site/CookieNotice";
import { CartDrawer } from "@/components/site/CartDrawer";
import { SiteFooter } from "@/components/site/SiteFooter";
import "./globals.css";

// Data comes from the API at request time (cached briefly via fetch), so `next build` does not need the API.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: `${site.name} — Équipement médical en Tunisie`, template: `%s — ${site.name}` },
  description: "Matériel de diagnostic, mobilier médical, aides à la mobilité et consommables. Livraison partout en Tunisie, paiement à la livraison.",
  icons: { icon: "/favicon.svg" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The shell must still render if the API is briefly unavailable.
  const [settings, categories] = await Promise.all([
    getSettings().catch(() => ({ deliveryFee: 8, freeDeliveryFrom: 300 })),
    getCategories().catch(() => []),
  ]);
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" />
      </head>
      <body>
        <CartProvider settings={settings}>
          <div className="flex min-h-screen flex-col font-sans">
            <DemoBanner />
            <SiteHeader settings={settings} />
            <main className="flex-1">{children}</main>
            <SiteFooter categories={categories} />
          </div>
          <CartDrawer />
          <CookieNotice />
          <Toaster position="top-center" />
        </CartProvider>
      </body>
    </html>
  );
}
