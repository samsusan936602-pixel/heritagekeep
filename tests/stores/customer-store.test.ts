import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useCustomerStore } from "@/lib/customer-store";

describe("customer store", () => {
  beforeEach(() => {
    useCustomerStore.setState({
      customer: null,
      hasHydrated: false,
    });
    useCustomerStore.persist.clearStorage();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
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
    expect(
      `${localStorage.getItem("heritagekeep-customer") ?? ""}${sessionStorage.getItem("heritagekeep-customer-session") ?? ""}`,
    ).not.toContain("password");
  });

  it("keeps a non-remembered sign-in in the current tab across refresh", async () => {
    useCustomerStore.getState().signIn("  TAB.Keeper@Example.COM  ", false);

    expect(localStorage.getItem("heritagekeep-customer")).toBeNull();
    expect(sessionStorage.getItem("heritagekeep-customer-session")).toContain(
      "tab.keeper@example.com",
    );
    expect(sessionStorage.getItem("heritagekeep-customer-session")).not.toContain(
      "password",
    );

    vi.resetModules();
    const freshModule = await import("@/lib/customer-store");
    await freshModule.hydrateCustomerStore();

    expect(freshModule.useCustomerStore.getState()).toMatchObject({
      customer: { name: "tab.keeper", email: "tab.keeper@example.com" },
      hasHydrated: true,
    });
  });

  it("persists a remembered sign-in across browser sessions", () => {
    useCustomerStore.getState().signIn("remembered@example.com", true);

    expect(localStorage.getItem("heritagekeep-customer")).toContain(
      "remembered@example.com",
    );
    expect(sessionStorage.getItem("heritagekeep-customer-session")).toBeNull();
  });

  it("replaces a remembered customer with a tab-only customer without reviving the old one", async () => {
    useCustomerStore.getState().signIn("remembered-a@example.com", true);

    useCustomerStore.getState().signIn("session-b@example.com", false);

    expect(useCustomerStore.getState().customer).toEqual({
      name: "session-b",
      email: "session-b@example.com",
    });
    expect(localStorage.getItem("heritagekeep-customer")).toBeNull();
    expect(sessionStorage.getItem("heritagekeep-customer-session")).toContain(
      "session-b@example.com",
    );

    sessionStorage.clear();
    vi.resetModules();
    const freshModule = await import("@/lib/customer-store");
    await freshModule.hydrateCustomerStore();
    expect(freshModule.useCustomerStore.getState().customer).toBeNull();
  });

  it("keeps the remembered customer when switching to a tab session cannot delete it", () => {
    useCustomerStore.getState().signIn("remembered-a@example.com", true);
    const persistedBefore = localStorage.getItem("heritagekeep-customer");
    const originalRemoveItem = Storage.prototype.removeItem;
    const removeSpy = vi
      .spyOn(Storage.prototype, "removeItem")
      .mockImplementation(function (this: Storage, key: string) {
        if (this === localStorage && key === "heritagekeep-customer") {
          throw new Error("storage unavailable");
        }
        return originalRemoveItem.call(this, key);
      });

    expect(() =>
      useCustomerStore.getState().signIn("session-b@example.com", false),
    ).toThrow("Unable to start this sign-in session.");
    expect(useCustomerStore.getState().customer).toEqual({
      name: "remembered-a",
      email: "remembered-a@example.com",
    });
    expect(localStorage.getItem("heritagekeep-customer")).toBe(persistedBefore);
    expect(sessionStorage.getItem("heritagekeep-customer-session")).toBeNull();

    removeSpy.mockRestore();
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
    expect(localStorage.getItem("heritagekeep-customer")).toBeNull();
  });

  it("keeps a failed persistent sign-out signed out on refresh and supports retry", async () => {
    useCustomerStore.getState().register("Avery Keeper", "avery@example.com");
    const persistedBefore = localStorage.getItem("heritagekeep-customer");
    const originalRemoveItem = Storage.prototype.removeItem;
    const removeSpy = vi
      .spyOn(Storage.prototype, "removeItem")
      .mockImplementation(function (this: Storage, key: string) {
        if (this === localStorage && key === "heritagekeep-customer") {
          throw new Error("storage unavailable");
        }
        return originalRemoveItem.call(this, key);
      });

    expect(() => useCustomerStore.getState().signOut()).toThrow(
      "Unable to finish signing out.",
    );
    expect(useCustomerStore.getState().customer).toBeNull();
    expect(localStorage.getItem("heritagekeep-customer")).toBe(persistedBefore);
    expect(sessionStorage.getItem("heritagekeep-customer-signed-out")).toBe("1");

    vi.resetModules();
    const freshModule = await import("@/lib/customer-store");
    await freshModule.hydrateCustomerStore();
    expect(freshModule.useCustomerStore.getState().customer).toBeNull();

    removeSpy.mockRestore();
    expect(() => freshModule.useCustomerStore.getState().signOut()).not.toThrow();
    expect(localStorage.getItem("heritagekeep-customer")).toBeNull();
    expect(sessionStorage.getItem("heritagekeep-customer-signed-out")).toBeNull();
  });
});
