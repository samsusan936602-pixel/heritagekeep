"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { CustomerSession } from "./commerce/types";

export type CustomerState = {
  customer: CustomerSession | null;
  hasHydrated: boolean;
  signIn(email: string, remember?: boolean): void;
  register(name: string, email: string): void;
  signOut(): void;
};

const CUSTOMER_STORAGE_KEY = "heritagekeep-customer";
const SESSION_CUSTOMER_KEY = "heritagekeep-customer-session";
const SIGNED_OUT_KEY = "heritagekeep-customer-signed-out";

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

function setCustomerWithoutPersistence(customer: CustomerSession | null): void {
  suppressStorageWrite = true;
  try {
    useCustomerStore.setState({ customer });
  } finally {
    suppressStorageWrite = false;
  }
}

function clearSessionCustomer(): void {
  sessionStorage.removeItem(SESSION_CUSTOMER_KEY);
  sessionStorage.removeItem(SIGNED_OUT_KEY);
}

function customerStorageKey(): string {
  return useCustomerStore.persist.getOptions().name ?? CUSTOMER_STORAGE_KEY;
}

function startSessionCustomer(customer: CustomerSession): void {
  const storageKey = customerStorageKey();
  let rememberedCustomer: string | null | undefined;

  try {
    rememberedCustomer = localStorage.getItem(storageKey);
    localStorage.removeItem(storageKey);
    sessionStorage.setItem(SESSION_CUSTOMER_KEY, JSON.stringify(customer));
    sessionStorage.removeItem(SIGNED_OUT_KEY);
  } catch {
    try {
      sessionStorage.removeItem(SESSION_CUSTOMER_KEY);
      if (rememberedCustomer !== undefined && rememberedCustomer !== null) {
        localStorage.setItem(storageKey, rememberedCustomer);
      }
    } catch {
      // Preserve the original transition failure; no new customer reaches memory.
    }
    throw new Error("Unable to start this sign-in session.");
  }

  setCustomerWithoutPersistence(customer);
}

function signOutCustomer(): void {
  setCustomerWithoutPersistence(null);

  try {
    sessionStorage.setItem(SIGNED_OUT_KEY, "1");
    sessionStorage.removeItem(SESSION_CUSTOMER_KEY);
    localStorage.removeItem(customerStorageKey());
    sessionStorage.removeItem(SIGNED_OUT_KEY);
  } catch {
    throw new Error("Unable to finish signing out.");
  }
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set) => ({
      customer: null,
      hasHydrated: false,
      signIn: (email, remember = false) => {
        const normalizedEmail = normalizeEmail(email);
        const customer = {
          name: normalizedEmail.split("@", 1)[0],
          email: normalizedEmail,
        };

        if (remember) {
          clearSessionCustomer();
          set({ customer });
          return;
        }

        startSessionCustomer(customer);
      },
      register: (name, email) => {
        clearSessionCustomer();
        set({ customer: sanitizeCustomer({ name, email }) });
      },
      signOut: signOutCustomer,
    }),
    {
      name: CUSTOMER_STORAGE_KEY,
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

  try {
    const signedOut = sessionStorage.getItem(SIGNED_OUT_KEY) === "1";
    const storedSession = sessionStorage.getItem(SESSION_CUSTOMER_KEY);
    if (signedOut || storedSession) {
      const sessionCustomer = signedOut
        ? null
        : sanitizeCustomer(JSON.parse(storedSession ?? "null") as CustomerSession | null);
      setCustomerWithoutPersistence(sessionCustomer);
      setHasHydrated(true);
      return;
    }
  } catch {
    throw new Error("Unable to restore saved customer data.");
  }

  await useCustomerStore.persist.rehydrate();

  if (lastHydrationError) throw new Error(lastHydrationError);
}
