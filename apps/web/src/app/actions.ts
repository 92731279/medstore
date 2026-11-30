"use server";
import { redirect } from "next/navigation";
import { ApiError, createOrder, getProducts, sendContact } from "@/lib/api";
import type { Product } from "@/lib/types";

/** Refreshes cart lines from the catalogue (current prices, removed products). */
export async function syncCart(slugs: string[]): Promise<Pick<Product, "slug" | "name" | "brand" | "price" | "image">[]> {
  if (!slugs.length) return [];
  const products = await getProducts({ slugs: slugs.slice(0, 50).join(",") });
  return products.map(({ slug, name, brand, price, image }) => ({ slug, name, brand, price, image }));
}

// `values` is echoed back on error: React resets uncontrolled inputs after a form action,
// so without it customers would lose everything they typed.
export type OrderFormState = { error?: string; values?: Record<string, string> };

export async function placeOrder(_prev: OrderFormState, form: FormData): Promise<OrderFormState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const values = Object.fromEntries(["prenom", "nom", "tel", "email", "adresse", "ville", "cp"].map((k) => [k, get(k)]));
  let items: { slug: string; quantity: number }[];
  try {
    items = JSON.parse(get("items"));
  } catch {
    return { error: "Panier invalide, veuillez recharger la page.", values };
  }
  if (form.get("cgv") !== "on") return { error: "Veuillez accepter les conditions générales de vente.", values };
  const fulfillment = get("mode") === "PICKUP" ? "PICKUP" : "DELIVERY";

  let number: string;
  try {
    const order = await createOrder({
      firstName: get("prenom"), lastName: get("nom"), phone: get("tel"), email: get("email"), fulfillment, acceptTerms: form.get("cgv") === "on",
      ...(fulfillment === "DELIVERY" && { address: get("adresse"), city: get("ville"), postalCode: get("cp") }),
      items,
    });
    number = order.number;
  } catch (e) {
    if (e instanceof ApiError && e.status < 500) return { error: e.message, values };
    console.error("placeOrder failed", e);
    return { error: "Une erreur est survenue, veuillez réessayer dans un instant.", values };
  }
  redirect(`/confirmation/${number}`);
}

export type ContactState = { ok?: boolean; error?: string; values?: Record<string, string> };

export async function submitContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const values = Object.fromEntries(["name", "email", "subject", "message"].map((k) => [k, get(k)]));
  // Champ piège : invisible pour les humains, rempli par les robots.
  if (get("website")) return { ok: true };
  try {
    await sendContact({ name: values.name, email: values.email, subject: values.subject, message: values.message });
    return { ok: true };
  } catch (e) {
    if (e instanceof ApiError && e.status < 500) return { error: e.message, values };
    console.error("submitContact failed", e);
    return { error: "Le message n'a pas pu être envoyé. Réessayez dans un instant ou appelez-nous.", values };
  }
}
