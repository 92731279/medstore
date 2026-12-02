import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/site/AuthForms";
import { getCustomerToken } from "@/lib/session";

export const metadata: Metadata = { title: "Connexion", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/compte" } = await searchParams;
  if (await getCustomerToken()) redirect(/^\/(?!\/)[\w\-./?=&%]*$/.test(next) ? next : "/compte");
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Connexion</h1>
      <p className="mt-2 mb-6 text-muted-foreground">Retrouvez vos commandes et vos adresses.</p>
      <LoginForm next={next} />
    </div>
  );
}
