"use client";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { loginAction, registerAction, type AuthState } from "@/app/compte/actions";

const field = "mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-4 text-sm outline-hidden focus:border-ring focus:ring-3 focus:ring-ring/20";
const btn = "inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 font-bold text-primary-foreground shadow-soft hover:bg-primary/90 disabled:opacity-60";

export function LoginForm({ next }: { next: string }) {
  const [s, action, pending] = useActionState<AuthState, FormData>(loginAction, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm font-semibold">E-mail ou téléphone<input name="identifier" defaultValue={s.values?.identifier} required autoComplete="username" className={field} /></label>
      <label className="block text-sm font-semibold">Mot de passe<input name="password" type="password" required autoComplete="current-password" className={field} /></label>
      {s.error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">{s.error}</p>}
      <button disabled={pending} className={btn}>{pending && <Loader2 className="size-4 animate-spin" />}Se connecter</button>
      <p className="text-center text-sm text-muted-foreground">Pas encore de compte ? <Link href={`/compte/inscription?next=${encodeURIComponent(next)}`} className="font-bold text-primary">Créer un compte</Link></p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [s, action, pending] = useActionState<AuthState, FormData>(registerAction, {});
  const v = s.values ?? {};
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">Prénom<input name="firstName" defaultValue={v.firstName} required maxLength={60} autoComplete="given-name" className={field} /></label>
        <label className="text-sm font-semibold">Nom<input name="lastName" defaultValue={v.lastName} required maxLength={60} autoComplete="family-name" className={field} /></label>
      </div>
      <label className="block text-sm font-semibold">E-mail<input name="email" type="email" defaultValue={v.email} required autoComplete="email" className={field} /></label>
      <label className="block text-sm font-semibold">Téléphone<input name="phone" type="tel" defaultValue={v.phone} required autoComplete="tel" placeholder="+216 20 123 456" className={field} /></label>
      <label className="block text-sm font-semibold">Mot de passe (8 caractères minimum)<input name="password" type="password" required minLength={8} maxLength={100} autoComplete="new-password" className={field} /></label>
      <label className="block text-sm font-semibold">Confirmer le mot de passe<input name="confirm" type="password" required minLength={8} maxLength={100} autoComplete="new-password" className={field} /></label>
      <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <input type="checkbox" name="cgv" required className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]" />
        <span>J&apos;accepte les <Link href="/conditions-generales-de-vente" target="_blank" className="font-semibold text-primary underline">conditions générales</Link> et la <Link href="/confidentialite" target="_blank" className="font-semibold text-primary underline">politique de confidentialité</Link>.</span>
      </label>
      {s.error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">{s.error}</p>}
      <button disabled={pending} className={btn}>{pending && <Loader2 className="size-4 animate-spin" />}Créer mon compte</button>
      <p className="text-center text-sm text-muted-foreground">Déjà inscrit ? <Link href={`/compte/connexion?next=${encodeURIComponent(next)}`} className="font-bold text-primary">Se connecter</Link></p>
    </form>
  );
}
