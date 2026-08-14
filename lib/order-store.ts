"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CompletedOrder } from "./commerce/types";

export type OrderState = {
  latestOrder: CompletedOrder | null;
  setLatestOrder(order: CompletedOrder): void;
  clearLatestOrder(): void;
};

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      latestOrder: null,
      setLatestOrder: (latestOrder) => set({ latestOrder }),
      clearLatestOrder: () => set({ latestOrder: null }),
    }),
    {
      name: "heritagekeep-latest-order",
      partialize: (state) => ({ latestOrder: state.latestOrder }),
    },
  ),
);
