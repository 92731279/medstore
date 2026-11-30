// Interface strings, keyed by language (ported from the prototype, not wired into the UI yet).
// When you add AR/EN, plug these into next-intl and handle RTL via <html dir>.
export type Lang = "fr" | "ar" | "en";
export const languages: { code: Lang; label: string; dir: "ltr" | "rtl" }[] = [
  { code: "fr", label: "Français", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "en", label: "English", dir: "ltr" },
];

const fr = {
  navHome: "Accueil",
  navCatalogue: "Catalogue",
  navPros: "Professionnels",
  navContact: "Contact",
  search: "Rechercher un produit…",
  addToCart: "Ajouter au panier",
  added: "Ajouté au panier",
  cart: "Panier",
  account: "Mon compte",
  inStock: "En stock",
  lowStock: "Stock limité",
  outOfStock: "Sur commande",
};
export type Dict = typeof fr;
export const dictionaries: Record<Lang, Dict> = {
  fr,
  en: { ...fr, navHome: "Home", navCatalogue: "Catalogue", navPros: "Professionals", search: "Search a product…", addToCart: "Add to cart", added: "Added to cart", cart: "Cart", account: "My account", inStock: "In stock", lowStock: "Low stock", outOfStock: "On order" },
  ar: { ...fr, navHome: "الرئيسية", navCatalogue: "الكتالوج", navPros: "المهنيون", navContact: "اتصل بنا", search: "ابحث عن منتج…", addToCart: "أضف إلى السلة", added: "تمت الإضافة", cart: "السلة", account: "حسابي", inStock: "متوفر", lowStock: "مخزون محدود", outOfStock: "حسب الطلب" },
};
