import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCustomerStore } from "@/lib/customer-store";

describe("customer store", () => {
  beforeEach(() => {
    useCustomerStore.setState({
      customer: null,
      hasHydrated: false,
    });
    useCustomerStore.persist.clearStorage();
  });

  it("starts signed out", () => {
    expect(useCustomerStore.getState().customer).toBeNull();
  });

  it("registers and persists only the customer name and email", () => {
    useCustomerStore.getState().register("Avery Keeper", "avery@example.com");

    expect(useCustomerStore.getState().customer).toEqual({
      name: "Avery Keeper",
      email: "avery@example.com",
    });
    expect(JSON.parse(localStorage.getItem("heritagekeep-customer") ?? "null")).toEqual({
      state: {
        customer: { name: "Avery Keeper", email: "avery@example.com" },
      },
      version: 0,
    });
  });

  it("signs in from an email without accepting a password", () => {
    expect(useCustomerStore.getState().signIn.length).toBe(1);

    useCustomerStore.getState().signIn("avery@example.com");

    expect(useCustomerStore.getState().customer).toEqual({
      name: "avery",
      email: "avery@example.com",
    });
    expect(localStorage.getItem("heritagekeep-customer")).not.toContain("password");
  });

  it("trims customer fields and lower-cases email addresses", () => {
    useCustomerStore
      .getState()
      .register("  Avery Keeper  ", "  AVERY.Keeper@Example.COM  ");

    expect(useCustomerStore.getState().customer).toEqual({
      name: "Avery Keeper",
      email: "avery.keeper@example.com",
    });

    useCustomerStore.getState().signIn("  SECOND.Keeper@Example.COM  ");
    expect(useCustomerStore.getState().customer).toEqual({
      name: "second.keeper",
      email: "second.keeper@example.com",
    });
  });

  it("does not hydrate until the explicit browser boundary is called", async () => {
    localStorage.setItem(
      "heritagekeep-customer",
      JSON.stringify({
        state: { customer: { name: "Stored Keeper", email: "stored@example.com" } },
        version: 0,
      }),
    );
    vi.resetModules();
    const freshModule = await import("@/lib/customer-store");

    expect(freshModule.useCustomerStore.persist.getOptions().skipHydration).toBe(true);
    expect(freshModule.useCustomerStore.getState()).toMatchObject({
      customer: null,
      hasHydrated: false,
    });

    await freshModule.hydrateCustomerStore();

    expect(freshModule.useCustomerStore.getState()).toMatchObject({
      customer: { name: "Stored Keeper", email: "stored@example.com" },
      hasHydrated: true,
    });
  });

  it("hydrates successfully when the production state snapshot is immutable", async () => {
    vi.resetModules();
    const freshModule = await import("@/lib/customer-store");
    const storageKey = "test-frozen-customer";
    freshModule.useCustomerStore.persist.setOptions({ name: storageKey });
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        state: { customer: { name: "Frozen Keeper", email: "frozen@example.com" } },
        version: 0,
      }),
    );
    Object.freeze(freshModule.useCustomerStore.getState());

    await expect(freshModule.hydrateCustomerStore()).resolves.toBeUndefined();

    expect(freshModule.useCustomerStore.getState()).toMatchObject({
      customer: { name: "Frozen Keeper", email: "frozen@example.com" },
      hasHydrated: true,
    });
  });

  it("treats a missing persisted customer as an empty hydrated session", async () => {
    vi.resetModules();
    const freshModule = await import("@/lib/customer-store");
    const storageKey = "test-missing-customer";
    freshModule.useCustomerStore.persist.setOptions({ name: storageKey });
    localStorage.removeItem(storageKey);

    await expect(freshModule.hydrateCustomerStore()).resolves.toBeUndefined();

    expect(freshModule.useCustomerStore.getState()).toMatchObject({
      customer: null,
      hasHydrated: true,
    });
    expect(localStorage.getItem(storageKey)).toBeNull();
  });

  it("reports corrupted persisted data and can retry hydration", async () => {
    vi.resetModules();
    const freshModule = await import("@/lib/customer-store");
    const storageKey = "test-corrupted-customer";
    freshModule.useCustomerStore.persist.setOptions({ name: storageKey });
    localStorage.setItem(storageKey, "{not-json");

    await expect(freshModule.hydrateCustomerStore()).rejects.toThrow(
      "Unable to restore saved customer data.",
    );
    expect(localStorage.getItem(storageKey)).toBe("{not-json");
    expect(freshModule.useCustomerStore.getState()).toMatchObject({
      customer: null,
      hasHydrated: false,
    });

    localStorage.setItem(
      storageKey,
      JSON.stringify({
        state: {
          customer: {
            name: "  Retry Keeper  ",
            email: "  RETRY@Example.COM  ",
            password: "must-not-hydrate",
          },
        },
        version: 0,
      }),
    );

    await expect(freshModule.hydrateCustomerStore()).resolves.toBeUndefined();
    expect(freshModule.useCustomerStore.getState()).toMatchObject({
      customer: { name: "Retry Keeper", email: "retry@example.com" },
      hasHydrated: true,
    });
    expect(JSON.stringify(freshModule.useCustomerStore.getState())).not.toContain(
      "must-not-hydrate",
    );
  });

  it("signs out and removes the persisted customer", () => {
    useCustomerStore.getState().register("Avery Keeper", "avery@example.com");

    useCustomerStore.getState().signOut();

    expect(useCustomerStore.getState().customer).toBeNull();
    expect(JSON.parse(localStorage.getItem("heritagekeep-customer") ?? "null").state).toEqual({
      customer: null,
    });
  });
});
