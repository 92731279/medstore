import "server-only";
import type { AdminCategory, AdminProduct, AdminStats, Category, CategoryInput, Order, OrderStatus, Product, ProductInput, ShopSettings } from "./types";

const API_URL = process.env.API_URL ?? "http://localhost:4000/api";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function apiError(res: Response) {
  let message = `Erreur ${res.status}`;
  try {
    const body = await res.json();
    message = Array.isArray(body.message) ? body.message[0] : (body.message ?? message);
  } catch { /* non-JSON error body */ }
  return new ApiError(res.status, message);
}

type Opts = RequestInit & { revalidate?: number; token?: string };

async function request<T>(path: string, { revalidate, token, ...init }: Opts = {}): Promise<T> {
  const res = await fetch(API_URL + path, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token && { authorization: `Bearer ${token}` }),
      ...init.headers,
    },
    ...(revalidate !== undefined ? { next: { revalidate } } : { cache: "no-store" as const }),
  });
  if (!res.ok) throw await apiError(res);
  return res.json() as Promise<T>;
}

const qs = (params: Record<string, string | number | boolean | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "" && v !== false) p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

// Public catalogue (cached briefly; admin edits call revalidatePath).
export const getSettings = () => request<ShopSettings>("/settings", { revalidate: 60 });
export const getCategories = () => request<Category[]>("/categories", { revalidate: 60 });
export const getBrands = () => request<string[]>("/brands", { revalidate: 60 });
export const getProducts = (q: { q?: string; category?: string; brand?: string; sort?: string; inStock?: boolean; featured?: boolean; slugs?: string; limit?: number }) =>
  request<Product[]>(`/products${qs(q)}`, { revalidate: 60 });
export async function getProduct(slug: string) {
  try {
    return await request<{ product: Product; related: Product[] }>(`/products/${encodeURIComponent(slug)}`, { revalidate: 60 });
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

// Orders
export type OrderPayload = {
  firstName: string; lastName: string; phone: string; email: string; fulfillment: "DELIVERY" | "PICKUP";
  address?: string; city?: string; postalCode?: string; acceptTerms: boolean; items: { slug: string; quantity: number }[];
};
export const createOrder = (payload: OrderPayload) => request<Order>("/orders", { method: "POST", body: JSON.stringify(payload) });
export const sendContact = (p: { name: string; email: string; subject: string; message: string }) =>
  request<{ ok: true }>("/contact", { method: "POST", body: JSON.stringify(p) });
export async function getOrder(number: string) {
  try {
    return await request<Order>(`/orders/${encodeURIComponent(number)}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

// Admin
export const login = (email: string, password: string) =>
  request<{ accessToken: string }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
export const adminStats = (token: string) => request<AdminStats>("/admin/stats", { token });
export const adminOrders = (token: string, status?: OrderStatus) => request<Order[]>(`/admin/orders${qs({ status })}`, { token });
export const adminProducts = (token: string) => request<AdminProduct[]>("/admin/products", { token });
export const adminProduct = (token: string, id: string) => request<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`, { token });
export const adminSetOrderStatus = (token: string, number: string, status: OrderStatus) =>
  request<Order>(`/admin/orders/${encodeURIComponent(number)}/status`, { method: "PATCH", token, body: JSON.stringify({ status }) });
export const adminCreateProduct = (token: string, input: Partial<ProductInput>) =>
  request<AdminProduct>("/admin/products", { method: "POST", token, body: JSON.stringify(input) });
export const adminUpdateProduct = (token: string, id: string, patch: Partial<ProductInput>) =>
  request<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`, { method: "PATCH", token, body: JSON.stringify(patch) });
export const adminDeleteProduct = (token: string, id: string) =>
  request<{ deleted: true }>(`/admin/products/${encodeURIComponent(id)}`, { method: "DELETE", token });

export const adminCategories = (token: string) => request<AdminCategory[]>("/admin/categories", { token });
export const adminCreateCategory = (token: string, input: Partial<CategoryInput>) =>
  request<AdminCategory>("/admin/categories", { method: "POST", token, body: JSON.stringify(input) });
export const adminUpdateCategory = (token: string, id: number, patch: Partial<CategoryInput>) =>
  request<AdminCategory>(`/admin/categories/${id}`, { method: "PATCH", token, body: JSON.stringify(patch) });
export const adminDeleteCategory = (token: string, id: number) =>
  request<{ deleted: true }>(`/admin/categories/${id}`, { method: "DELETE", token });

/** Multipart upload: no JSON content-type, the boundary is set by fetch. */
export async function adminUpload(token: string, file: File) {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch(API_URL + "/admin/uploads", { method: "POST", headers: { authorization: `Bearer ${token}` }, body, cache: "no-store" });
  if (!res.ok) throw await apiError(res);
  return res.json() as Promise<{ url: string }>;
}
