"use client";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { loginAction, registerAction, type AuthState } from "@/app/compte/actions";
import { useI18n } from "@/lib/i18n-client";

const field = "mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-4 text-sm outline-hidden focus:border-ring focus:ring-3 focus:ring-ring/20";
const btn = "inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 font-bold text-primary-foreground shadow-soft hover:bg-primary/90 disabled:opacity-60";

export function LoginForm({ next }: { next: string }) {
  const { t } = useI18n();
  const [s, action, pending] = useActionState<AuthState, FormData>(loginAction, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm font-semibold">{t.emailOrPhone}<input name="identifier" defaultValue={s.values?.identifier} required autoComplete="username" className={field} /></label>
      <label className="block text-sm font-semibold">{t.passwordLabel}<input name="password" type="password" required autoComplete="current-password" className={field} /></label>
      {s.error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">{s.error}</p>}
      <button disabled={pending} className={btn}>{pending && <Loader2 className="size-4 animate-spin" />}{t.loginLink}</button>
      <p className="text-center text-sm text-muted-foreground">{t.noAccountYet} <Link href={`/compte/inscription?next=${encodeURIComponent(next)}`} className="font-bold text-primary">{t.createAccount}</Link></p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const { t } = useI18n();
  const [s, action, pending] = useActionState<AuthState, FormData>(registerAction, {});
  const v = s.values ?? {};
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">{t.firstName}<input name="firstName" defaultValue={v.firstName} required maxLength={60} autoComplete="given-name" className={field} /></label>
        <label className="text-sm font-semibold">{t.lastName}<input name="lastName" defaultValue={v.lastName} required maxLength={60} autoComplete="family-name" className={field} /></label>
      </div>
      <label className="block text-sm font-semibold">{t.email}<input name="email" type="email" defaultValue={v.email} required autoComplete="email" className={field} /></label>
      <label className="block text-sm font-semibold">{t.phone}<input name="phone" type="tel" defaultValue={v.phone} required autoComplete="tel" placeholder="+216 20 123 456" className={field} /></label>
      <label className="block text-sm font-semibold">{t.passwordMin}<input name="password" type="password" required minLength={8} maxLength={100} autoComplete="new-password" className={field} /></label>
      <label className="block text-sm font-semibold">{t.confirmPassword}<input name="confirm" type="password" required minLength={8} maxLength={100} autoComplete="new-password" className={field} /></label>
      <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <input type="checkbox" name="cgv" required className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]" />
        <span>{t.acceptTermsA}<Link href="/conditions-generales-de-vente" target="_blank" className="font-semibold text-primary underline">{t.termsLink}</Link>{t.acceptTermsB}<Link href="/confidentialite" target="_blank" className="font-semibold text-primary underline">{t.privacyLink}</Link>{t.acceptC}</span>
      </label>
      {s.error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">{s.error}</p>}
      <button disabled={pending} className={btn}>{pending && <Loader2 className="size-4 animate-spin" />}{t.registerBtn}</button>
      <p className="text-center text-sm text-muted-foreground">{t.alreadyRegistered} <Link href={`/compte/connexion?next=${encodeURIComponent(next)}`} className="font-bold text-primary">{t.loginLink}</Link></p>
    </form>
  );
}
