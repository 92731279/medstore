import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PackageSearch } from "lucide-react";

export const metadata: Metadata = { title: "Suivre ma commande", robots: { index: false, follow: false } };

async function track(form: FormData) {
  "use server";
  const n = String(form.get("number") ?? "").trim().toUpperCase().replace(/\s+/g, "");
  if (/^MS-[A-Z0-9]{8}$/.test(n)) redirect(`/confirmation/${n}`);
  redirect("/suivi?erreur=1");
}

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center sm:px-6">
      <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-secondary text-primary"><PackageSearch className="size-7" /></span>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight">Suivre ma commande</h1>
      <p className="mt-2 text-muted-foreground">Entrez le numéro reçu par e-mail (commençant par MS-). Pas besoin de compte.</p>
      <form action={track} className="mt-6 flex gap-2">
        <input name="number" required placeholder="MS-XXXXXXXX" aria-label="Numéro de commande" maxLength={14} className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-card px-4 text-sm uppercase outline-hidden focus:border-ring" />
        <button className="rounded-full bg-primary px-6 font-bold text-primary-foreground hover:bg-primary/90">Suivre</button>
      </form>
      {erreur && <p role="alert" className="mt-3 text-sm font-semibold text-destructive">Numéro invalide : il ressemble à MS-ABCD2345.</p>}
    </div>
  );
}
