"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { CompletedOrder } from "./commerce/types";

export type OrderState = {
  latestOrder: CompletedOrder | null;
  hasHydrated: boolean;
  setLatestOrder(order: CompletedOrder): void;
  clearLatestOrder(): void;
};

function sanitizeCompletedOrder(order: CompletedOrder | null): CompletedOrder | null {
  if (!order) return null;

  return {
    id: order.id,
    createdAt: order.createdAt,
    contact: {
      email: order.contact.email,
      ...(order.contact.phone === undefined ? {} : { phone: order.contact.phone }),
    },
    shippingAddress: {
      firstName: order.shippingAddress.firstName,
      lastName: order.shippingAddress.lastName,
      address: order.shippingAddress.address,
      ...(order.shippingAddress.apartment === undefined
        ? {}
        : { apartment: order.shippingAddress.apartment }),
      city: order.shippingAddress.city,
      state: order.shippingAddress.state,
      zip: order.shippingAddress.zip,
      country: order.shippingAddress.country,
    },
    payment: {
      brand: order.payment.brand,
      last4: order.payment.last4,
    },
    lines: order.lines.map((line) => ({
      productId: line.productId,
      slug: line.slug,
      title: line.title,
      price: line.price,
      image: line.image,
      variantId: line.variantId,
      variantTitle: line.variantTitle,
      quantity: line.quantity,
    })),
    totals: {
      subtotal: order.totals.subtotal,
      shipping: order.totals.shipping,
      tax: order.totals.tax,
      total: order.totals.total,
    },
  };
}

let lastHydrationError: string | null = null;
let suppressStorageWrite = false;
const orderStorage = createJSONStorage<Pick<OrderState, "latestOrder">>(
  () => localStorage,
);
const hydrationSafeStorage = orderStorage
  ? {
      getItem: orderStorage.getItem,
      removeItem: orderStorage.removeItem,
      setItem: (
        name: string,
        value: { state: Pick<OrderState, "latestOrder">; version?: number },
      ) => {
        if (suppressStorageWrite) return;
        return orderStorage.setItem(name, value);
      },
    }
  : undefined;

function setHasHydrated(hasHydrated: boolean): void {
  suppressStorageWrite = true;
  try {
    useOrderStore.setState({ hasHydrated });
  } finally {
    suppressStorageWrite = false;
  }
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      latestOrder: null,
      hasHydrated: false,
      setLatestOrder: (latestOrder) =>
        set({ latestOrder: sanitizeCompletedOrder(latestOrder) }),
      clearLatestOrder: () => set({ latestOrder: null }),
    }),
    {
      name: "heritagekeep-latest-order",
      storage: hydrationSafeStorage,
      skipHydration: true,
      partialize: (state) => ({
        latestOrder: sanitizeCompletedOrder(state.latestOrder),
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<OrderState> | undefined;
        return {
          ...currentState,
          latestOrder: sanitizeCompletedOrder(persisted?.latestOrder ?? null),
        };
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          lastHydrationError = "Unable to restore saved order data.";
          return;
        }

        lastHydrationError = null;
        setHasHydrated(true);
      },
    },
  ),
);

export async function hydrateOrderStore(): Promise<void> {
  if (typeof window === "undefined") return;

  setHasHydrated(false);
  lastHydrationError = null;
  await useOrderStore.persist.rehydrate();

  if (lastHydrationError) throw new Error(lastHydrationError);
}
