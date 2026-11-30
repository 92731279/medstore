import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-7xl font-extrabold text-primary">404</p>
      <h1 className="mt-4 text-xl font-bold">Page introuvable</h1>
      <p className="mt-2 text-sm text-muted-foreground">La page demandée n'existe pas ou a été déplacée.</p>
      <Link href="/" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">Retour à l'accueil</Link>
    </div>
  );
}
