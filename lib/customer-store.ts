"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CustomerSession } from "./commerce/types";

export type CustomerState = {
  customer: CustomerSession | null;
  hasHydrated: boolean;
  hydrationError: string | null;
  signIn(email: string): void;
  register(name: string, email: string): void;
  signOut(): void;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function sanitizeCustomer(customer: CustomerSession | null): CustomerSession | null {
  if (!customer) return null;

  return {
    name: customer.name.trim(),
    email: normalizeEmail(customer.email),
  };
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set) => ({
      customer: null,
      hasHydrated: false,
      hydrationError: null,
      signIn: (email) => {
        const normalizedEmail = normalizeEmail(email);
        set({
          customer: {
            name: normalizedEmail.split("@", 1)[0],
            email: normalizedEmail,
          },
        });
      },
      register: (name, email) =>
        set({ customer: sanitizeCustomer({ name, email }) }),
      signOut: () => set({ customer: null }),
    }),
    {
      name: "heritagekeep-customer",
      skipHydration: true,
      partialize: (state) => ({ customer: sanitizeCustomer(state.customer) }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<CustomerState>;
        return {
          ...currentState,
          customer: sanitizeCustomer(persisted.customer ?? null),
        };
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          useCustomerStore.setState({
            hasHydrated: false,
            hydrationError: "Unable to restore saved customer data.",
          });
          return;
        }

        useCustomerStore.setState({
          hasHydrated: true,
          hydrationError: null,
        });
      },
    },
  ),
);

export async function hydrateCustomerStore(): Promise<void> {
  if (typeof window === "undefined") return;

  const state = useCustomerStore.getState();
  state.hasHydrated = false;
  state.hydrationError = null;
  await useCustomerStore.persist.rehydrate();

  const hydrationError = useCustomerStore.getState().hydrationError;
  if (hydrationError) throw new Error(hydrationError);
}
