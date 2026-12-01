"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ApiError, customerAddAddress, customerDeleteAddress, customerLogin, customerPassword, customerRegister, customerUpdate, customerUpdateAddress,
} from "@/lib/api";
import { clearCustomerToken, requireCustomerToken, setCustomerToken } from "@/lib/session";
import type { AddressInput } from "@/lib/types";

export type AuthState = { error?: string; values?: Record<string, string> };

const message = (e: unknown) => {
  if (e instanceof ApiError) return e.status === 429 ? "Trop de tentatives, réessayez dans une minute." : e.message;
  return "Service indisponible, réessayez plus tard.";
};
// Redirection interne uniquement (évite qu'un lien forgé renvoie le client vers un autre site après la connexion).
const safeNext = (n: string) => (/^\/(?!\/)[\w\-./?=&%]*$/.test(n) ? n : "/compte");

export async function registerAction(_p: AuthState, f: FormData): Promise<AuthState> {
  const g = (k: string) => String(f.get(k) ?? "").trim();
  const values = { firstName: g("firstName"), lastName: g("lastName"), email: g("email"), phone: g("phone") };
  const password = String(f.get("password") ?? "");
  if (password !== String(f.get("confirm") ?? "")) return { error: "Les deux mots de passe ne correspondent pas.", values };
  if (f.get("cgv") !== "on") return { error: "Veuillez accepter les conditions générales et la politique de confidentialité.", values };
  try {
    await setCustomerToken((await customerRegister({ ...values, password })).accessToken);
  } catch (e) { return { error: message(e), values }; }
  redirect(safeNext(g("next")));
}

export async function loginAction(_p: AuthState, f: FormData): Promise<AuthState> {
  const identifier = String(f.get("identifier") ?? "").trim();
  try {
    await setCustomerToken((await customerLogin(identifier, String(f.get("password") ?? ""))).accessToken);
  } catch (e) {
    return { error: e instanceof ApiError && e.status === 401 ? "Identifiants invalides." : message(e), values: { identifier } };
  }
  redirect(safeNext(String(f.get("next") ?? "")));
}

export async function logoutAction() {
  await clearCustomerToken();
  redirect("/");
}

export type Result = { ok: true } | { ok: false; error: string };
const run = async (fn: (t: string) => Promise<unknown>): Promise<Result> => {
  const token = await requireCustomerToken();
  try { await fn(token); revalidatePath("/compte"); return { ok: true }; }
  catch (e) {
    if (e instanceof ApiError && e.status === 401) { await clearCustomerToken(); redirect("/compte/connexion"); }
    return { ok: false, error: message(e) };
  }
};

export const updateProfileAction = async (b: { firstName: string; lastName: string; phone: string }) => run((t) => customerUpdate(t, b));
export const changePasswordAction = async (current: string, next: string) => run((t) => customerPassword(t, current, next));
export const addAddressAction = async (a: AddressInput) => run((t) => customerAddAddress(t, a));
export const updateAddressAction = async (id: number, a: AddressInput) => run((t) => customerUpdateAddress(t, id, a));
export const deleteAddressAction = async (id: number) => run((t) => customerDeleteAddress(t, id));
