import { Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "../generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { productInclude, toProductDto } from "../common/serializers";
import type { ProductQueryDto } from "./dto";

const ORDER_BY: Record<string, Prisma.ProductOrderByWithRelationInput[]> = {
  pertinence: [{ sortOrder: "asc" }, { name: "asc" }],
  "prix-asc": [{ price: "asc" }],
  "prix-desc": [{ price: "desc" }],
  note: [{ rating: "desc" }, { name: "asc" }],
};

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async categories() {
    const rows = await this.prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    });
    return rows.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      image: c.image,
      productCount: c._count.products,
    }));
  }

  async brands() {
    const rows = await this.prisma.product.findMany({
      where: { isActive: true },
      distinct: ["brand"],
      select: { brand: true },
      orderBy: { brand: "asc" },
    });
    return rows.map((r) => r.brand);
  }

  async list(q: ProductQueryDto) {
    const where: Prisma.ProductWhereInput = {
      isActive: true,
      ...(q.category && { category: { slug: q.category } }),
      ...(q.brand && { brand: q.brand }),
      ...(q.inStock && { stock: { not: "ON_ORDER" } }),
      ...(q.featured && { featured: true }),
      ...(q.slugs && { slug: { in: q.slugs.split(",").slice(0, 100) } }),
      ...(q.q && {
        OR: [
          { name: { contains: q.q, mode: "insensitive" } },
          { brand: { contains: q.q, mode: "insensitive" } },
          { short: { contains: q.q, mode: "insensitive" } },
        ],
      }),
    };
    const rows = await this.prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: ORDER_BY[q.sort ?? "pertinence"],
      take: q.limit ?? 100,
    });
    return rows.map(toProductDto);
  }

  async bySlug(slug: string) {
    const p = await this.prisma.product.findFirst({ where: { slug, isActive: true }, include: productInclude });
    if (!p) throw new NotFoundException("Produit introuvable");
    const related = await this.prisma.product.findMany({
      where: { isActive: true, categoryId: p.categoryId, id: { not: p.id } },
      include: productInclude,
      orderBy: { sortOrder: "asc" },
      take: 3,
    });
    return { product: toProductDto(p), related: related.map(toProductDto) };
  }
}
