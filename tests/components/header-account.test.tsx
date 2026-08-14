import { render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import Header from "@/components/layout/Header";
import { useCustomerStore } from "@/lib/customer-store";

describe("header account entry", () => {
  beforeEach(() => {
    useCustomerStore.setState({ customer: null, hasHydrated: false });
    useCustomerStore.persist.clearStorage();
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

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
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
});
