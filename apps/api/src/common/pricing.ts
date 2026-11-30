// Pure pricing rules. Amounts are handled in millimes (integers) to avoid float drift:
// 1 TND = 1000 millimes.
export type ShopSettings = { deliveryFee: number; freeDeliveryFrom: number };
export type Fulfillment = "DELIVERY" | "PICKUP";

export const toMillimes = (tnd: number) => Math.round(tnd * 1000);
export const fromMillimes = (m: number) => (m / 1000).toFixed(3);

export function deliveryFeeMillimes(subtotalMillimes: number, fulfillment: Fulfillment, s: ShopSettings) {
  if (fulfillment === "PICKUP" || subtotalMillimes >= toMillimes(s.freeDeliveryFrom)) return 0;
  return toMillimes(s.deliveryFee);
}

export function computeTotals(
  lines: { unitPrice: number; quantity: number }[],
  fulfillment: Fulfillment,
  settings: ShopSettings,
) {
  const subtotal = lines.reduce((sum, l) => sum + toMillimes(l.unitPrice) * l.quantity, 0);
  const delivery = deliveryFeeMillimes(subtotal, fulfillment, settings);
  return { subtotal, delivery, total: subtotal + delivery };
}
