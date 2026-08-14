"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CustomerSession } from "./commerce/types";

export type CustomerState = {
  customer: CustomerSession | null;
  signIn(email: string): void;
  register(name: string, email: string): void;
  signOut(): void;
};

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set) => ({
      customer: null,
      signIn: (email) =>
        set({
          customer: {
            name: email.split("@", 1)[0],
            email,
          },
        }),
      register: (name, email) => set({ customer: { name, email } }),
      signOut: () => set({ customer: null }),
    }),
    {
      name: "heritagekeep-customer",
      partialize: (state) => ({ customer: state.customer }),
    },
  ),
);
