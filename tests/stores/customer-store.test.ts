import { beforeEach, describe, expect, it } from "vitest";

import { useCustomerStore } from "@/lib/customer-store";

describe("customer store", () => {
  beforeEach(() => {
    useCustomerStore.setState({ customer: null });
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

  it("signs out and removes the persisted customer", () => {
    useCustomerStore.getState().register("Avery Keeper", "avery@example.com");

    useCustomerStore.getState().signOut();

    expect(useCustomerStore.getState().customer).toBeNull();
    expect(JSON.parse(localStorage.getItem("heritagekeep-customer") ?? "null").state).toEqual({
      customer: null,
    });
  });
});
