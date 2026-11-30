import { computeTotals } from "./pricing";

const settings = { deliveryFee: 8, freeDeliveryFrom: 300 };

describe("computeTotals", () => {
  it("adds the delivery fee under the free-delivery threshold", () => {
    const t = computeTotals([{ unitPrice: 59, quantity: 2 }], "DELIVERY", settings);
    expect(t).toEqual({ subtotal: 118000, delivery: 8000, total: 126000 });
  });

  it("offers delivery from the threshold (inclusive)", () => {
    const t = computeTotals([{ unitPrice: 150, quantity: 2 }], "DELIVERY", settings);
    expect(t.delivery).toBe(0);
  });

  it("never charges delivery for pickup", () => {
    expect(computeTotals([{ unitPrice: 10, quantity: 1 }], "PICKUP", settings).delivery).toBe(0);
  });

  it("does not drift on 3-decimal prices", () => {
    const t = computeTotals([{ unitPrice: 0.1, quantity: 3 }, { unitPrice: 0.2, quantity: 1 }], "PICKUP", settings);
    expect(t.subtotal).toBe(500);
  });
});
