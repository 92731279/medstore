import { Check, ClipboardCheck, PackageCheck, Truck, XCircle, type LucideIcon } from "lucide-react";
import type { Fulfillment, OrderStatus } from "@/lib/types";

const fmt = (d: Date) => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

/** Ajoute des jours ouvrables (hors dimanche, jour de fermeture de la boutique de démo). */
function addBusinessDays(from: Date, days: number) {
  const d = new Date(from);
  while (days > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) days--; }
  return d;
}

export function OrderTimeline({ status, fulfillment, createdAt }: { status: OrderStatus; fulfillment: Fulfillment; createdAt: string }) {
  if (status === "CANCELLED")
    return <p role="status" className="mt-8 flex items-center justify-center gap-2 rounded-2xl bg-destructive/10 p-4 text-sm font-semibold text-destructive"><XCircle className="size-5" />Cette commande a été annulée.</p>;

  const pickup = fulfillment === "PICKUP";
  const steps: [LucideIcon, string, string][] = [
    [ClipboardCheck, "Commande reçue", "Nous l'avons bien enregistrée."],
    [PackageCheck, "En préparation", "Nous préparons vos articles."],
    [pickup ? PackageCheck : Truck, pickup ? "Prête au retrait" : "Livrée", pickup ? "Retrait en agence, paiement sur place." : "Paiement à la réception."],
  ];
  const current = status === "DELIVERED" ? 2 : status === "PREPARING" ? 1 : 0;
  const created = new Date(createdAt);

  return (
    <section aria-label="Suivi de la commande" className="mt-10 rounded-2xl border border-border bg-card p-6">
      <h2 className="font-extrabold">Suivi de votre commande</h2>
      <ol className="mt-6 grid gap-6 sm:grid-cols-3">
        {steps.map(([Icon, title, text], i) => {
          const done = i < current || status === "DELIVERED";
          const active = i === current && status !== "DELIVERED";
          return (
            <li key={title} aria-current={active ? "step" : undefined} className="relative flex gap-3 sm:block sm:text-center">
              <span className={`grid size-11 shrink-0 place-items-center rounded-full border-2 sm:mx-auto ${done ? "border-accent bg-accent text-accent-foreground" : active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-muted text-muted-foreground"}`}>
                {done ? <Check className="size-5" /> : <Icon className="size-5" />}
              </span>
              <div className="sm:mt-3"><p className={`text-sm font-bold ${!done && !active ? "text-muted-foreground" : ""}`}>{title}</p><p className="text-xs text-muted-foreground">{text}</p></div>
            </li>
          );
        })}
      </ol>
      {status !== "DELIVERED" && !pickup && (
        <p className="mt-6 rounded-xl bg-secondary p-3 text-center text-sm">
          Livraison estimée entre le <strong>{fmt(addBusinessDays(created, 1))}</strong> et le <strong>{fmt(addBusinessDays(created, 3))}</strong>.
        </p>
      )}
    </section>
  );
}
