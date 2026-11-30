import { site } from "@/lib/site";

export function DemoBanner() {
  if (!site.demo) return null;
  return (
    <div role="note" className="bg-coral px-4 py-2 text-center text-xs font-semibold text-coral-foreground">
      Site de démonstration : produits, prix et société fictifs. Aucune commande ne sera livrée.
    </div>
  );
}
