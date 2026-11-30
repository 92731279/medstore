"use client";
import { ShoppingCart } from "lucide-react";
import { useCart, type CartProduct } from "@/lib/cart";
import { flyToCart } from "@/lib/fly-to-cart";

export function AddToCartButton({ product }: { product: CartProduct }) {
  const { add, notifyAdded } = useCart();
  return (
    <button
      onClick={(e) => { add(product); flyToCart(e.currentTarget, product.image).then(notifyAdded); }}
      aria-label={`Ajouter ${product.name} au panier`}
      className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90 active:scale-95"
    >
      <ShoppingCart className="size-4" />Ajouter
    </button>
  );
}
