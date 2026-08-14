import { beforeEach, describe, expect, it, vi } from "vitest";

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
    useOrderStore.setState({
      latestOrder: null,
      hasHydrated: false,
    });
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
    const unsafeOrder = structuredClone(completedOrder) as CompletedOrder & {
      token: string;
      payment: CompletedOrder["payment"] & {
        cardNumber: string;
        securityCode: string;
      };
    };
    unsafeOrder.token = "private-token";
    unsafeOrder.payment.cardNumber = "4242424242424242";
    unsafeOrder.payment.securityCode = "123";

    useOrderStore.getState().setLatestOrder(unsafeOrder);

    const serialized = localStorage.getItem("heritagekeep-latest-order") ?? "";
    const storedOrder = useOrderStore.getState().latestOrder;
    expect(storedOrder).toEqual(completedOrder);
    expect(storedOrder).not.toBe(unsafeOrder);
    expect(storedOrder?.payment).not.toBe(unsafeOrder.payment);
    expect(storedOrder?.lines).not.toBe(unsafeOrder.lines);
    expect(serialized).not.toContain("4242424242424242");
    expect(JSON.stringify(storedOrder)).not.toContain("4242424242424242");
    expect(serialized).not.toContain("securityCode");
    expect(JSON.stringify(storedOrder)).not.toContain("securityCode");
    expect(serialized).not.toContain("private-token");
    expect(serialized).not.toContain('"cvv"');

    unsafeOrder.payment.last4 = "9999";
    unsafeOrder.lines[0].title = "Mutated title";
    unsafeOrder.totals.total = -1;

    expect(useOrderStore.getState().latestOrder).toEqual(completedOrder);
  });

  it("does not hydrate until the explicit browser boundary is called", async () => {
    localStorage.setItem(
      "heritagekeep-latest-order",
      JSON.stringify({ state: { latestOrder: completedOrder }, version: 0 }),
    );
    vi.resetModules();
    const freshModule = await import("@/lib/order-store");

    expect(freshModule.useOrderStore.persist.getOptions().skipHydration).toBe(true);
    expect(freshModule.useOrderStore.getState()).toMatchObject({
      latestOrder: null,
      hasHydrated: false,
    });

    await freshModule.hydrateOrderStore();

    expect(freshModule.useOrderStore.getState()).toMatchObject({
      latestOrder: completedOrder,
      hasHydrated: true,
    });
  });

  it("hydrates successfully when the production state snapshot is immutable", async () => {
    vi.resetModules();
    const freshModule = await import("@/lib/order-store");
    const storageKey = "test-frozen-order";
    freshModule.useOrderStore.persist.setOptions({ name: storageKey });
    localStorage.setItem(
      storageKey,
      JSON.stringify({ state: { latestOrder: completedOrder }, version: 0 }),
    );
    Object.freeze(freshModule.useOrderStore.getState());

    await expect(freshModule.hydrateOrderStore()).resolves.toBeUndefined();

    expect(freshModule.useOrderStore.getState()).toMatchObject({
      latestOrder: completedOrder,
      hasHydrated: true,
    });
  });

  it("treats a missing persisted order as an empty hydrated store", async () => {
    vi.resetModules();
    const freshModule = await import("@/lib/order-store");
    const storageKey = "test-missing-order";
    freshModule.useOrderStore.persist.setOptions({ name: storageKey });
    localStorage.removeItem(storageKey);

    await expect(freshModule.hydrateOrderStore()).resolves.toBeUndefined();

    expect(freshModule.useOrderStore.getState()).toMatchObject({
      latestOrder: null,
      hasHydrated: true,
    });
    expect(localStorage.getItem(storageKey)).toBeNull();
  });

  it("reports corrupted persisted data and can retry with sanitized hydration", async () => {
    vi.resetModules();
    const freshModule = await import("@/lib/order-store");
    const storageKey = "test-corrupted-order";
    freshModule.useOrderStore.persist.setOptions({ name: storageKey });
    localStorage.setItem(storageKey, "{not-json");

    await expect(freshModule.hydrateOrderStore()).rejects.toThrow(
      "Unable to restore saved order data.",
    );
    expect(localStorage.getItem(storageKey)).toBe("{not-json");
    expect(freshModule.useOrderStore.getState()).toMatchObject({
      latestOrder: null,
      hasHydrated: false,
    });

    const unsafePersistedOrder = structuredClone(completedOrder) as CompletedOrder & {
      token: string;
      payment: CompletedOrder["payment"] & { cardNumber: string };
    };
    unsafePersistedOrder.token = "private-token";
    unsafePersistedOrder.payment.cardNumber = "4242424242424242";
    localStorage.setItem(
      storageKey,
      JSON.stringify({ state: { latestOrder: unsafePersistedOrder }, version: 0 }),
    );

    await expect(freshModule.hydrateOrderStore()).resolves.toBeUndefined();
    expect(freshModule.useOrderStore.getState()).toMatchObject({
      latestOrder: completedOrder,
      hasHydrated: true,
    });
    expect(JSON.stringify(freshModule.useOrderStore.getState())).not.toContain(
      "4242424242424242",
    );
    expect(JSON.stringify(freshModule.useOrderStore.getState())).not.toContain(
      "private-token",
    );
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
