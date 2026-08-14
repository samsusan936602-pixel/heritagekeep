import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import LoginPage from "@/app/auth/login/page";
import RegisterPage from "@/app/auth/register/page";
import { useCustomerStore } from "@/lib/customer-store";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

describe("account pages", () => {
  beforeEach(() => {
    push.mockReset();
    window.history.replaceState({}, "", "/auth/login");
    useCustomerStore.setState({ customer: null, hasHydrated: true });
    useCustomerStore.persist.clearStorage();
  });

  it("reports an invalid login email inline", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email address/i), "not-an-email");
    await user.type(screen.getByLabelText(/^password$/i), "long-enough-password");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    const error = await screen.findByText(/enter a valid email address/i);
    expect(error).toHaveAttribute("role", "alert");
    expect(screen.getByLabelText(/email address/i)).toHaveAttribute("aria-invalid", "true");
    expect(push).not.toHaveBeenCalled();
  });

  it("rejects a short login password", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email address/i), "keeper@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "short");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByText(/at least 8 characters/i)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("signs in with a normalized email, stores no password, and honors a safe return path", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/auth/login?returnTo=%2Fcheckout");
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email address/i), "  KEEPER@Example.COM  ");
    await user.type(screen.getByLabelText(/^password$/i), "archival-care");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/checkout"));
    expect(useCustomerStore.getState().customer).toEqual({
      name: "keeper",
      email: "keeper@example.com",
    });
    expect(localStorage.getItem("heritagekeep-customer")).not.toContain("archival-care");
  });

  it.each([
    ["external", "https://evil.example/steal"],
    ["protocol-relative", "//evil.example/steal"],
  ])("rejects %s return targets", async (_kind, returnTo) => {
    const user = userEvent.setup();
    window.history.replaceState(
      {},
      "",
      `/auth/login?returnTo=${encodeURIComponent(returnTo)}`,
    );
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email address/i), "keeper@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "archival-care");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
  });

  it("reveals and hides a password accessibly", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);
    const password = screen.getByLabelText(/^password$/i);

    expect(password).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: /show password/i }));
    expect(password).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: /hide password/i }));
    expect(password).toHaveAttribute("type", "password");
  });

  it("reports short and mismatched registration passwords", async () => {
    const user = userEvent.setup();
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/full name/i), "Avery Keeper");
    await user.type(screen.getByLabelText(/email address/i), "avery@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "short");
    await user.type(screen.getByLabelText(/confirm password/i), "different");
    await user.click(screen.getByRole("checkbox", { name: /i agree/i }));
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText(/at least 8 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
  });

  it("requires acceptance of the terms", async () => {
    const user = userEvent.setup();
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/full name/i), "Avery Keeper");
    await user.type(screen.getByLabelText(/email address/i), "avery@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "archival-care");
    await user.type(screen.getByLabelText(/confirm password/i), "archival-care");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText(/accept the terms/i)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("registers with normalized fields and persists no password", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/auth/register?returnTo=%2Fshop");
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/full name/i), "  Avery Keeper  ");
    await user.type(screen.getByLabelText(/email address/i), "  AVERY@Example.COM  ");
    await user.type(screen.getByLabelText(/^password$/i), "archival-care");
    await user.type(screen.getByLabelText(/confirm password/i), "archival-care");
    await user.click(screen.getByRole("checkbox", { name: /i agree/i }));
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/shop"));
    expect(useCustomerStore.getState().customer).toEqual({
      name: "Avery Keeper",
      email: "avery@example.com",
    });
    expect(localStorage.getItem("heritagekeep-customer")).not.toContain("archival-care");
  });
});
