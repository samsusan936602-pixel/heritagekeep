import { describe, expect, it } from "vitest";

import { createCompletedOrder } from "@/lib/commerce/order";

describe("createCompletedOrder", () => {
  it("creates a stable dated identifier and retains every line item", () => {
    const lines = [
      {
        productId: "product-1",
        slug: "archival-print",
        title: "Archival Print",
        price: 42,
        image: "/images/products/archival-print.jpg",
        variantId: "variant-1",
        variantTitle: "Walnut",
        quantity: 2,
      },
    ];

    const order = createCompletedOrder(
      {
        contact: { email: "keeper@example.com", phone: "555-0100" },
        shippingAddress: {
          firstName: "Avery",
          lastName: "Keeper",
          address: "42 Archive Lane",
          apartment: "Suite 2",
          city: "Dover",
          state: "DE",
          zip: "19901",
          country: "United States",
        },
        payment: { brand: "visa", last4: "4242" },
        lines,
        totals: { subtotal: 84, shipping: 0, tax: 6.72, total: 90.72 },
      },
      {
        clock: () => new Date("2026-08-14T23:59:58.000Z"),
        randomBytes: (length) =>
          Uint8Array.from([0xab, 0xcd, 0xef].slice(0, length)),
      },
    );

    expect(order.id).toBe("HK-20260814-ABCDEF");
    expect(order.id).toMatch(/^HK-\d{8}-[0-9A-F]{6}$/);
    expect(order.createdAt).toBe("2026-08-14T23:59:58.000Z");
    expect(order.lines).toEqual(lines);
  });

  it("copies only the payment brand and last four digits", () => {
    const unsafePayment = {
      brand: "visa" as const,
      last4: "4242",
      cardNumber: "4242424242424242",
      securityCode: "123",
    };

    const order = createCompletedOrder(
      {
        contact: { email: "keeper@example.com" },
        shippingAddress: {
          firstName: "Avery",
          lastName: "Keeper",
          address: "42 Archive Lane",
          city: "Dover",
          state: "DE",
          zip: "19901",
          country: "United States",
        },
        payment: unsafePayment,
        lines: [],
        totals: { subtotal: 0, shipping: 0, tax: 0, total: 0 },
      },
      {
        clock: () => new Date("2026-08-14T00:00:00.000Z"),
        randomBytes: () => Uint8Array.from([0, 1, 2]),
      },
    );

    expect(order.payment).toEqual({ brand: "visa", last4: "4242" });
    expect(JSON.stringify(order)).not.toContain("4242424242424242");
    expect(JSON.stringify(order)).not.toContain("123");
  });
});
