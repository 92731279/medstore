import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { getSettings } from "@/lib/api";
import { formatTND } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Livraison et retrait" };

export default async function Page() {
  const s = await getSettings().catch(() => ({ deliveryFee: 8, freeDeliveryFrom: 300 }));
  return (
    <LegalPage title="Livraison et retrait">
      <h2>Livraison à domicile</h2>
      <ul>
        <li>Délai indicatif : 24 à 72 heures ouvrables après confirmation de la commande.</li>
        <li>Frais : {formatTND(s.deliveryFee)}, offerts à partir de {formatTND(s.freeDeliveryFrom)} d&apos;achats.</li>
        <li>Paiement en espèces au livreur à la réception.</li>
      </ul>
      <h2>Retrait en agence</h2>
      <p>Gratuit. {site.pickupLabel} Nous vous contactons dès que la commande est prête.</p>
      <h2>À la réception</h2>
      <p>Vérifiez l&apos;état du colis en présence du livreur et signalez toute anomalie sous 48 heures à {site.email} ou au {site.phone}.</p>
    </LegalPage>
  );
}
