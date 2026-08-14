"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { CustomerSession } from "./commerce/types";

export type CustomerState = {
  customer: CustomerSession | null;
  hasHydrated: boolean;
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

let lastHydrationError: string | null = null;
let suppressStorageWrite = false;
const customerStorage = createJSONStorage<Pick<CustomerState, "customer">>(
  () => localStorage,
);
const hydrationSafeStorage = customerStorage
  ? {
      getItem: customerStorage.getItem,
      removeItem: customerStorage.removeItem,
      setItem: (
        name: string,
        value: { state: Pick<CustomerState, "customer">; version?: number },
      ) => {
        if (suppressStorageWrite) return;
        return customerStorage.setItem(name, value);
      },
    }
  : undefined;

function setHasHydrated(hasHydrated: boolean): void {
  suppressStorageWrite = true;
  try {
    useCustomerStore.setState({ hasHydrated });
  } finally {
    suppressStorageWrite = false;
  }
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set) => ({
      customer: null,
      hasHydrated: false,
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
      storage: hydrationSafeStorage,
      skipHydration: true,
      partialize: (state) => ({ customer: sanitizeCustomer(state.customer) }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<CustomerState> | undefined;
        return {
          ...currentState,
          customer: sanitizeCustomer(persisted?.customer ?? null),
        };
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          lastHydrationError = "Unable to restore saved customer data.";
          return;
        }

        lastHydrationError = null;
        setHasHydrated(true);
      },
    },
  ),
);

export async function hydrateCustomerStore(): Promise<void> {
  if (typeof window === "undefined") return;

  setHasHydrated(false);
  lastHydrationError = null;
  await useCustomerStore.persist.rehydrate();

  if (lastHydrationError) throw new Error(lastHydrationError);
}
