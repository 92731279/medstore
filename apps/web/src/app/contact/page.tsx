import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Nous contacter" };

export default function ContactPage() {
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_320px]">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Nous contacter</h1>
        <p className="mt-2 mb-6 text-muted-foreground">Une question sur un produit ou une commande ? Écrivez-nous.</p>
        <ContactForm />
      </div>
      <aside className="h-fit rounded-2xl border border-border bg-card p-6 text-sm">
        <ul className="space-y-4 text-muted-foreground">
          <li className="flex gap-2"><MapPin className="size-4 shrink-0 text-accent" />{site.address}</li>
          <li className="flex gap-2"><Phone className="size-4 shrink-0 text-accent" />{site.phone}</li>
          <li className="flex gap-2"><Mail className="size-4 shrink-0 text-accent" />{site.email}</li>
          <li className="flex gap-2"><Clock className="size-4 shrink-0 text-accent" />{site.hours}</li>
        </ul>
      </aside>
    </div>
  );
}
