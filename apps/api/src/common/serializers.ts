import type { Prisma } from "../generated/prisma/client";

export const productInclude = { category: true } satisfies Prisma.ProductInclude;
export type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export function toProductDto(p: ProductRow) {
  return {
    id: p.id,
    slug: p.slug,
    reference: p.reference,
    name: p.name,
    brand: p.brand,
    category: p.category.slug,
    categoryName: p.category.name,
    price: Number(p.price),
    oldPrice: p.oldPrice ? Number(p.oldPrice) : null,
    image: p.image,
    stock: p.stock,
    rating: Number(p.rating),
    short: p.short,
    description: p.description,
    featured: p.featured,
    isActive: p.isActive,
    specs: p.specs as [string, string][],
  };
}

/** Admin view: adds the exact quantity and the category id (never exposed publicly). */
export function toAdminProductDto(p: ProductRow) {
  return { ...toProductDto(p), categoryId: p.categoryId, quantity: p.quantity };
}

export const orderInclude = { items: true } satisfies Prisma.OrderInclude;
export type OrderRow = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

export function toOrderDto(o: OrderRow) {
  return {
    number: o.number,
    status: o.status,
    fulfillment: o.fulfillment,
    createdAt: o.createdAt.toISOString(),
    customer: {
      name: o.customerName,
      phone: o.phone,
      email: o.email,
      address: o.address,
      city: o.city,
      postalCode: o.postalCode,
    },
    items: o.items.map((i) => ({
      productId: i.productId,
      name: i.name,
      unitPrice: Number(i.unitPrice),
      quantity: i.quantity,
    })),
    subtotal: Number(o.subtotal),
    deliveryFee: Number(o.deliveryFee),
    discount: Number(o.discount),
    promoCode: o.promoCode,
    total: Number(o.total),
  };
}
