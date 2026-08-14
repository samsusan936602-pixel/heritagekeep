import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Header from "@/components/layout/Header";
import { useCustomerStore } from "@/lib/customer-store";

describe("header account entry", () => {
  beforeEach(() => {
    useCustomerStore.setState({
      customer: null,
      hasHydrated: false,
    });
    useCustomerStore.persist.clearStorage();
    sessionStorage.clear();
  });

  it("renders a signed-out link without regressing search and cart controls", async () => {
    render(<Header />);

    expect(await screen.findByRole("link", { name: /sign in/i })).toHaveAttribute(
      "href",
      "/auth/login",
    );
    expect(screen.getByRole("button", { name: /search/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cart/i })).toBeInTheDocument();
  });

  it("gates customer content before hydration", () => {
    useCustomerStore.setState({
      customer: { name: "Stored Keeper", email: "stored@example.com" },
      hasHydrated: false,
    });

    const html = renderToString(<Header />);

    expect(html).not.toContain("Stored Keeper");
    expect(html).not.toContain("stored@example.com");
  });

  it("explicitly hydrates a persisted customer and shows their desktop name", async () => {
    localStorage.setItem(
      "heritagekeep-customer",
      JSON.stringify({
        state: { customer: { name: "Stored Keeper", email: "stored@example.com" } },
        version: 0,
      }),
    );
    render(<Header />);

    expect(await screen.findByRole("button", { name: /account for stored keeper/i })).toHaveTextContent(
      "Stored",
    );
  });

  it("falls back to a safe signed-out control when persisted data is corrupted", async () => {
    localStorage.setItem("heritagekeep-customer", "{not-json");

    render(<Header />);

    expect(await screen.findByRole("link", { name: /sign in/i })).toHaveAttribute(
      "href",
      "/auth/login",
    );
    expect(useCustomerStore.getState()).toMatchObject({
      customer: null,
      hasHydrated: false,
    });
    expect(screen.getByRole("alert")).toHaveTextContent(/could not restore your account/i);
    expect(screen.getByRole("button", { name: /retry account loading/i })).toBeInTheDocument();
  });

  it("opens an accessible product category search that submits a supported shop query", async () => {
    const user = userEvent.setup();
    render(<Header />);

    const trigger = screen.getByRole("button", { name: /search/i });
    await user.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const search = screen.getByRole("search", { name: /product search/i });
    expect(search).toHaveAttribute("action", "/shop");
    expect(search).toHaveAttribute("method", "get");
    const category = screen.getByRole("combobox", { name: /product category/i });
    expect(category).toHaveAttribute("name", "category");
    await user.selectOptions(category, "photo-storage");
    expect(category).toHaveValue("photo-storage");
    expect(screen.getByRole("button", { name: /search products/i })).toBeInTheDocument();
  });

  it("opens a keyboard-usable account menu and returns focus when Escape closes it", async () => {
    const user = userEvent.setup();
    useCustomerStore.setState({
      customer: { name: "Avery Keeper", email: "avery@example.com" },
      hasHydrated: true,
    });
    render(<Header />);

    const trigger = screen.getByRole("button", { name: /account for avery keeper/i });
    expect(trigger).toHaveTextContent("Avery");
    expect(trigger).not.toHaveTextContent("Keeper");
    await user.click(trigger);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByText("Account: avery@example.com")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /sign out/i })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("focuses the first menu item for ArrowDown and closes on outside pointer", async () => {
    const user = userEvent.setup();
    useCustomerStore.setState({
      customer: { name: "Avery Keeper", email: "avery@example.com" },
      hasHydrated: true,
    });
    render(<Header />);
    const trigger = screen.getByRole("button", { name: /account for avery keeper/i });

    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: /sign out/i })).toHaveFocus();

    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes the account menu when focus tabs outside", async () => {
    const user = userEvent.setup();
    useCustomerStore.setState({
      customer: { name: "Avery Keeper", email: "avery@example.com" },
      hasHydrated: true,
    });
    render(<Header />);
    await user.click(screen.getByRole("button", { name: /account for avery keeper/i }));

    await user.tab();

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes and returns focus when Shift+Tab leaves the only menu item", async () => {
    const user = userEvent.setup();
    useCustomerStore.setState({
      customer: { name: "Avery Keeper", email: "avery@example.com" },
      hasHydrated: true,
    });
    render(<Header />);
    const trigger = screen.getByRole("button", { name: /account for avery keeper/i });
    await user.click(trigger);
    expect(screen.getByRole("menuitem", { name: /sign out/i })).toHaveFocus();

    await user.tab({ shift: true });

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("uses a compact 320px layout while preserving account and cart actions", async () => {
    render(<Header />);

    const search = screen.getByRole("button", { name: /search/i });
    expect(search).toHaveClass("hidden", "min-[360px]:flex");
    expect(await screen.findByRole("link", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cart/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /heritage keep/i })).toHaveClass(
      "text-xl",
      "min-[360px]:text-2xl",
    );
  });

  it("signs out, closes the menu, and restores focus", async () => {
    const user = userEvent.setup();
    useCustomerStore.setState({
      customer: { name: "Avery Keeper", email: "avery@example.com" },
      hasHydrated: true,
    });
    render(<Header />);

    const trigger = screen.getByRole("button", { name: /account for avery keeper/i });
    await user.click(trigger);
    await user.click(screen.getByRole("menuitem", { name: /sign out/i }));

    await waitFor(() => expect(useCustomerStore.getState().customer).toBeNull());
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /sign in/i })).toHaveFocus();
  });

  it("reports a failed persistent sign-out and retries without reviving the user", async () => {
    const user = userEvent.setup();
    useCustomerStore.getState().register("Avery Keeper", "avery@example.com");
    useCustomerStore.setState({ hasHydrated: true });
    const originalRemoveItem = Storage.prototype.removeItem;
    const removeSpy = vi
      .spyOn(Storage.prototype, "removeItem")
      .mockImplementation(function (this: Storage, key: string) {
        if (this === localStorage && key === "heritagekeep-customer") {
          throw new Error("storage unavailable");
        }
        return originalRemoveItem.call(this, key);
      });
    render(<Header />);

    await user.click(screen.getByRole("button", { name: /account for avery keeper/i }));
    await user.click(screen.getByRole("menuitem", { name: /sign out/i }));

    expect(await screen.findByRole("link", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(/could not finish signing you out/i);
    expect(sessionStorage.getItem("heritagekeep-customer-signed-out")).toBe("1");

    removeSpy.mockRestore();
    await user.click(screen.getByRole("button", { name: /retry sign out/i }));
    await waitFor(() => expect(localStorage.getItem("heritagekeep-customer")).toBeNull());
    expect(screen.queryByText(/could not finish signing you out/i)).not.toBeInTheDocument();
  });
});
