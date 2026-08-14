import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LoginPage from "@/app/auth/login/page";
import RegisterPage from "@/app/auth/register/page";
import { getSafeReturnTo } from "@/components/auth/AuthShell";
import { useCustomerStore } from "@/lib/customer-store";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
const originalActions = {
  register: useCustomerStore.getState().register,
  signIn: useCustomerStore.getState().signIn,
  signOut: useCustomerStore.getState().signOut,
};

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

describe("safe auth return targets", () => {
  it.each([
    ["single-encoded", "?returnTo=%2F%2561uth%2Flogin"],
    ["double-encoded", "?returnTo=%2F%252561uth%2Flogin"],
    ["malformed percent encoding", `?returnTo=${encodeURIComponent("/%E0%A4%A/login")}`],
  ])("rejects a %s auth pathname", (_kind, search) => {
    expect(getSafeReturnTo(search, "/auth/login")).toBe("/");
  });
});

describe("account pages", () => {
  beforeEach(() => {
    push.mockReset();
    window.history.replaceState({}, "", "/auth/login");
    useCustomerStore.setState({
      customer: null,
      hasHydrated: true,
      ...originalActions,
    });
    useCustomerStore.persist.clearStorage();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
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
    expect(screen.getByLabelText(/email address/i)).toHaveFocus();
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

  it("links password recovery to contact support", () => {
    render(<LoginPage />);

    expect(screen.getByRole("link", { name: /forgot password/i })).toHaveAttribute(
      "href",
      "/contact",
    );
  });

  it("offers an unchecked Remember me control with clear refresh scope", () => {
    render(<LoginPage />);

    expect(screen.getByRole("checkbox", { name: /remember me/i })).not.toBeChecked();
    expect(screen.getByText(/this tab/i)).toBeInTheDocument();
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
    expect(localStorage.getItem("heritagekeep-customer")).toBeNull();
    expect(sessionStorage.getItem("heritagekeep-customer-session")).toContain(
      "keeper@example.com",
    );
    expect(
      `${localStorage.getItem("heritagekeep-customer") ?? ""}${sessionStorage.getItem("heritagekeep-customer-session") ?? ""}`,
    ).not.toContain("archival-care");
  });

  it("persists the customer only when Remember me is selected", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email address/i), "keeper@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "archival-care");
    await user.click(screen.getByRole("checkbox", { name: /remember me/i }));
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
    expect(localStorage.getItem("heritagekeep-customer")).toContain(
      "keeper@example.com",
    );
    expect(localStorage.getItem("heritagekeep-customer")).not.toContain(
      "archival-care",
    );
    expect(sessionStorage.getItem("heritagekeep-customer-session")).toBeNull();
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

  it("rejects a login return target that resolves to the current auth page", async () => {
    const user = userEvent.setup();
    window.history.replaceState(
      {},
      "",
      `/auth/login?returnTo=${encodeURIComponent("/auth/login?next=again#form")}`,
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

  it("announces login submission until the async boundary completes", async () => {
    vi.useFakeTimers();
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "keeper@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "archival-care" },
    });

    fireEvent.submit(screen.getByRole("button", { name: /^sign in$/i }).closest("form")!);

    expect(screen.getByRole("status")).toHaveTextContent(/signing in/i);
    expect(push).not.toHaveBeenCalled();
    await act(async () => vi.runAllTimersAsync());
    expect(push).toHaveBeenCalledWith("/");
    vi.useRealTimers();
  });

  it("does not commit or navigate when a pending login unmounts", async () => {
    vi.useFakeTimers();
    const { unmount } = render(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "keeper@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "archival-care" },
    });
    fireEvent.submit(screen.getByRole("button", { name: /^sign in$/i }).closest("form")!);

    unmount();
    await act(async () => vi.runAllTimersAsync());

    expect(useCustomerStore.getState().customer).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });

  it("ignores repeated login submissions while one is pending", async () => {
    vi.useFakeTimers();
    const signIn = vi.fn(originalActions.signIn);
    useCustomerStore.setState({ signIn });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "keeper@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "archival-care" },
    });
    const form = screen.getByRole("button", { name: /^sign in$/i }).closest("form")!;

    fireEvent.submit(form);
    fireEvent.submit(form);
    await act(async () => vi.runAllTimersAsync());

    expect(signIn).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledTimes(1);
  });

  it("keeps login submission locked after navigation starts", async () => {
    vi.useFakeTimers();
    const signIn = vi.fn(originalActions.signIn);
    useCustomerStore.setState({ signIn });
    push.mockReturnValueOnce(new Promise(() => undefined));
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "keeper@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "archival-care" },
    });
    const form = screen.getByRole("button", { name: /^sign in$/i }).closest("form")!;

    fireEvent.submit(form);
    await act(async () => vi.runAllTimersAsync());
    expect(screen.getByRole("status")).toHaveTextContent(/signing in/i);

    fireEvent.submit(form);
    await act(async () => vi.runAllTimersAsync());
    expect(signIn).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledTimes(1);
  });

  it("submits login after StrictMode replays the mount effect", async () => {
    vi.useFakeTimers();
    render(
      <StrictMode>
        <LoginPage />
      </StrictMode>,
    );
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "keeper@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "archival-care" },
    });
    fireEvent.submit(screen.getByRole("button", { name: /^sign in$/i }).closest("form")!);

    await act(async () => vi.runAllTimersAsync());

    expect(push).toHaveBeenCalledWith("/");
    expect(screen.getByRole("status")).toHaveTextContent(/signing in/i);
  });

  it("rolls back a login when customer persistence fails", async () => {
    vi.useFakeTimers();
    vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
      throw new Error("storage unavailable");
    });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "keeper@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "archival-care" },
    });
    fireEvent.submit(screen.getByRole("button", { name: /^sign in$/i }).closest("form")!);

    await act(async () => vi.runAllTimersAsync());

    expect(useCustomerStore.getState().customer).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent(/could not sign you in/i);
    expect(push).not.toHaveBeenCalled();
  });

  it("rolls back and unlocks login when navigation throws synchronously", async () => {
    vi.useFakeTimers();
    push.mockImplementationOnce(() => {
      throw new Error("navigation unavailable");
    });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "keeper@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "archival-care" },
    });
    fireEvent.submit(screen.getByRole("button", { name: /^sign in$/i }).closest("form")!);

    await act(async () => vi.runAllTimersAsync());

    expect(useCustomerStore.getState().customer).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent(/could not sign you in/i);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("reports short and mismatched registration passwords", async () => {
    const user = userEvent.setup();
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/full name/i), "Avery Keeper");
    await user.type(screen.getByLabelText(/email address/i), "avery@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "short");
    await user.type(screen.getByLabelText(/confirm password/i, { selector: "input" }), "different");
    await user.click(screen.getByRole("checkbox", { name: /i agree/i }));
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText(/at least 8 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toHaveFocus();
  });

  it("gives each registration password reveal its field name", () => {
    render(<RegisterPage />);

    expect(screen.getByRole("button", { name: "Show Password" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show Confirm Password" })).toBeInTheDocument();
  });

  it("requires acceptance of the terms", async () => {
    const user = userEvent.setup();
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/full name/i), "Avery Keeper");
    await user.type(screen.getByLabelText(/email address/i), "avery@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "archival-care");
    await user.type(
      screen.getByLabelText(/confirm password/i, { selector: "input" }),
      "archival-care",
    );
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText(/accept the terms/i)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("does not toggle terms acceptance when a policy link is clicked", async () => {
    render(<RegisterPage />);
    const checkbox = screen.getByRole("checkbox", { name: /i agree/i });
    const termsLink = screen.getByRole("link", { name: /terms of service/i });

    termsLink.addEventListener("click", (event) => event.preventDefault(), { once: true });
    fireEvent.click(termsLink);

    expect(checkbox).not.toBeChecked();
    expect(checkbox).toHaveAttribute("id", "register-terms");
    expect(termsLink.closest("label")).toBeNull();
  });

  it("registers with normalized fields and persists no password", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/auth/register?returnTo=%2Fshop");
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/full name/i), "  Avery Keeper  ");
    await user.type(screen.getByLabelText(/email address/i), "  AVERY@Example.COM  ");
    await user.type(screen.getByLabelText(/^password$/i), "archival-care");
    await user.type(
      screen.getByLabelText(/confirm password/i, { selector: "input" }),
      "archival-care",
    );
    await user.click(screen.getByRole("checkbox", { name: /i agree/i }));
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/shop"));
    expect(useCustomerStore.getState().customer).toEqual({
      name: "Avery Keeper",
      email: "avery@example.com",
    });
    expect(localStorage.getItem("heritagekeep-customer")).not.toContain("archival-care");
  });

  it("rejects a registration return target that resolves to the current auth page", async () => {
    const user = userEvent.setup();
    window.history.replaceState(
      {},
      "",
      `/auth/register?returnTo=${encodeURIComponent("/auth/register?next=again#form")}`,
    );
    render(<RegisterPage />);

    await user.type(screen.getByLabelText(/full name/i), "Avery Keeper");
    await user.type(screen.getByLabelText(/email address/i), "avery@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "archival-care");
    await user.type(
      screen.getByLabelText(/confirm password/i, { selector: "input" }),
      "archival-care",
    );
    await user.click(screen.getByRole("checkbox", { name: /i agree/i }));
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
  });

  it("announces registration submission until the async boundary completes", async () => {
    vi.useFakeTimers();
    render(<RegisterPage />);
    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Avery Keeper" },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "avery@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "archival-care" },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i, { selector: "input" }), {
      target: { value: "archival-care" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: /i agree/i }));

    fireEvent.submit(screen.getByRole("button", { name: /^create account$/i }).closest("form")!);

    expect(screen.getByRole("status")).toHaveTextContent(/creating your account/i);
    expect(push).not.toHaveBeenCalled();
    await act(async () => vi.runAllTimersAsync());
    expect(push).toHaveBeenCalledWith("/");
    vi.useRealTimers();
  });

  it("submits registration after StrictMode replays the mount effect", async () => {
    vi.useFakeTimers();
    render(
      <StrictMode>
        <RegisterPage />
      </StrictMode>,
    );
    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Avery Keeper" },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "avery@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "archival-care" },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i, { selector: "input" }), {
      target: { value: "archival-care" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: /i agree/i }));
    fireEvent.submit(screen.getByRole("button", { name: /^create account$/i }).closest("form")!);

    await act(async () => vi.runAllTimersAsync());

    expect(push).toHaveBeenCalledWith("/");
    expect(screen.getByRole("status")).toHaveTextContent(/creating your account/i);
  });

  it("rolls back registration when customer persistence fails", async () => {
    vi.useFakeTimers();
    vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
      throw new Error("storage unavailable");
    });
    render(<RegisterPage />);
    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Avery Keeper" },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "avery@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "archival-care" },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i, { selector: "input" }), {
      target: { value: "archival-care" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: /i agree/i }));
    fireEvent.submit(screen.getByRole("button", { name: /^create account$/i }).closest("form")!);

    await act(async () => vi.runAllTimersAsync());

    expect(useCustomerStore.getState().customer).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent(/could not create your account/i);
    expect(push).not.toHaveBeenCalled();
  });

  it("rolls back and unlocks registration when navigation throws synchronously", async () => {
    vi.useFakeTimers();
    push.mockImplementationOnce(() => {
      throw new Error("navigation unavailable");
    });
    render(<RegisterPage />);
    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Avery Keeper" },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "avery@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "archival-care" },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i, { selector: "input" }), {
      target: { value: "archival-care" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: /i agree/i }));
    fireEvent.submit(screen.getByRole("button", { name: /^create account$/i }).closest("form")!);

    await act(async () => vi.runAllTimersAsync());

    expect(useCustomerStore.getState().customer).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent(/could not create your account/i);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
