import { beforeEach, describe, expect, it } from "vitest";

import { useOrderStore } from "@/lib/order-store";
import type { CompletedOrder } from "@/lib/commerce/types";

const completedOrder: CompletedOrder = {
  id: "HK-20260814-ABCDEF",
  createdAt: "2026-08-14T00:00:00.000Z",
  contact: { email: "avery@example.com" },
  shippingAddress: {
    firstName: "Avery",
    lastName: "Keeper",
    address: "42 Archive Lane",
    city: "Dover",
    state: "DE",
    zip: "19901",
    country: "United States",
  },
  payment: { brand: "visa", last4: "4242" },
  lines: [
    {
      productId: "product-1",
      slug: "archival-print",
      title: "Archival Print",
      price: 42,
      image: "/images/products/archival-print.jpg",
      variantId: "variant-1",
      variantTitle: "Walnut",
      quantity: 1,
    },
  ],
  totals: { subtotal: 42, shipping: 8.95, tax: 3.36, total: 54.31 },
};

describe("order store", () => {
  beforeEach(() => {
    useOrderStore.setState({ latestOrder: null });
    useOrderStore.persist.clearStorage();
  });

  it("starts without a completed order", () => {
    expect(useOrderStore.getState().latestOrder).toBeNull();
  });

  it("sets and persists the latest completed order under its own key", () => {
    useOrderStore.getState().setLatestOrder(completedOrder);

    expect(useOrderStore.getState().latestOrder).toEqual(completedOrder);
    const serialized = localStorage.getItem("heritagekeep-latest-order");
    expect(JSON.parse(serialized ?? "null").state).toEqual({ latestOrder: completedOrder });
    expect(localStorage.getItem("heritagekeep-customer")).toBeNull();
  });

  it("never serializes a full card number or security code", () => {
    useOrderStore.getState().setLatestOrder(completedOrder);

    const serialized = localStorage.getItem("heritagekeep-latest-order") ?? "";
    expect(serialized).not.toContain("4242424242424242");
    expect(serialized).not.toContain("securityCode");
    expect(serialized).not.toContain('"cvv"');
  });

  it("clears the latest completed order", () => {
    useOrderStore.getState().setLatestOrder(completedOrder);

    useOrderStore.getState().clearLatestOrder();

    expect(useOrderStore.getState().latestOrder).toBeNull();
    expect(JSON.parse(localStorage.getItem("heritagekeep-latest-order") ?? "null").state).toEqual({
      latestOrder: null,
    });
  });
});
