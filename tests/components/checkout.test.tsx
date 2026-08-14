import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import CheckoutPage from "@/app/checkout/page";
import { products } from "@/lib/data/products";
import { useOrderStore } from "@/lib/order-store";
import { useCartStore } from "@/lib/store";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

const product = products[0];
const variant = product.variants[0];
const cartItem = {
  productId: product.id,
  slug: product.slug,
  title: product.title,
  price: variant.price,
  image: product.images[0],
  variantId: variant.id,
  variantTitle: variant.title,
  quantity: 1,
};

const originalCartActions = {
  clearCart: useCartStore.getState().clearCart,
};
const originalOrderActions = {
  setLatestOrder: useOrderStore.getState().setLatestOrder,
  clearLatestOrder: useOrderStore.getState().clearLatestOrder,
};

async function renderCheckout() {
  render(<CheckoutPage />);
  await screen.findByRole("heading", { name: "Checkout" });
}

function progressStep(name: string) {
  return within(screen.getByRole("navigation", { name: "Checkout progress" })).getByText(name).closest("li");
}

async function completeContact(user: ReturnType<typeof userEvent.setup>) {
  await user.clear(screen.getByLabelText("Email address"));
  await user.type(screen.getByLabelText("Email address"), "keeper@example.com");
  await user.type(screen.getByLabelText("Phone number"), "302-555-0147");
  await user.click(screen.getByRole("button", { name: "Continue to shipping" }));
}

async function completeShipping(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("First name"), "Avery");
  await user.type(screen.getByLabelText("Last name"), "Keeper");
  await user.type(screen.getByLabelText("Street address"), "123 Archive Lane");
  await user.type(screen.getByLabelText("City"), "Dover");
  await user.selectOptions(screen.getByLabelText("State"), "DE");
  await user.type(screen.getByLabelText("ZIP code"), "19901");
  await user.click(screen.getByRole("button", { name: "Continue to payment" }));
}

async function completePayment(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Name on card"), "Avery Keeper");
  await user.type(screen.getByLabelText("Card number"), "4242 4242 4242 4242");
  await user.type(screen.getByLabelText("Expiration date"), "12/99");
  await user.type(screen.getByLabelText("Security code"), "123");
  await user.click(screen.getByRole("button", { name: "Review order" }));
}

async function reachReview(user: ReturnType<typeof userEvent.setup>) {
  await completeContact(user);
  await completeShipping(user);
  await completePayment(user);
}

describe("four-step checkout", () => {
  beforeEach(() => {
    push.mockReset();
    useCartStore.setState({ items: [cartItem], ...originalCartActions });
    useOrderStore.setState({
      latestOrder: null,
      hasHydrated: false,
      ...originalOrderActions,
    });
    localStorage.setItem(
      "heritagekeep-cart",
      JSON.stringify({ state: { items: [cartItem], isCartOpen: false }, version: 0 }),
    );
  });

  it("validates each step, preserves values on Back, and shows only masked payment in Review", async () => {
    const user = userEvent.setup();
    await renderCheckout();

    expect(within(screen.getByRole("navigation", { name: "Checkout progress" })).getAllByRole("listitem")).toHaveLength(4);
    expect(progressStep("Contact")).toHaveAttribute("aria-current", "step");
    await user.type(screen.getByLabelText("Email address"), "invalid-email");
    await user.click(screen.getByRole("button", { name: "Continue to shipping" }));
    expect(await screen.findByText("Enter a valid email address.")).toHaveAttribute("role", "alert");
    expect(screen.getByLabelText("Email address")).toHaveFocus();

    await completeContact(user);
    expect(progressStep("Shipping")).toHaveAttribute("aria-current", "step");
    await user.click(screen.getByRole("button", { name: "Continue to payment" }));
    expect(await screen.findByText("Enter your first name.")).toHaveAttribute("role", "alert");
    expect(screen.getByLabelText("First name")).toHaveFocus();

    await completeShipping(user);
    expect(progressStep("Payment")).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("checkbox", { name: "Billing address is the same as shipping" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Review order" }));
    expect(await screen.findByText("Enter the name shown on your card.")).toHaveAttribute("role", "alert");
    expect(screen.getByLabelText("Name on card")).toHaveFocus();

    await user.type(screen.getByLabelText("Name on card"), "Avery Keeper");
    await user.type(screen.getByLabelText("Card number"), "4242");
    await user.type(screen.getByLabelText("Expiration date"), "01/20");
    await user.type(screen.getByLabelText("Security code"), "1");
    await user.click(screen.getByRole("button", { name: "Review order" }));
    expect(await screen.findByText("Enter a valid card number.")).toBeInTheDocument();

    await user.clear(screen.getByLabelText("Card number"));
    await user.type(screen.getByLabelText("Card number"), "4242 4242 4242 4242");
    await user.clear(screen.getByLabelText("Expiration date"));
    await user.type(screen.getByLabelText("Expiration date"), "12/99");
    await user.clear(screen.getByLabelText("Security code"));
    await user.type(screen.getByLabelText("Security code"), "123");
    await user.click(screen.getByRole("button", { name: "Review order" }));

    expect(progressStep("Review")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText(/•••• 4242/)).toBeInTheDocument();
    expect(screen.queryByText("4242 4242 4242 4242")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back to payment" }));
    expect(screen.getByLabelText("Name on card")).toHaveValue("Avery Keeper");
    await user.click(screen.getByRole("button", { name: "Back to shipping" }));
    expect(screen.getByLabelText("Street address")).toHaveValue("123 Archive Lane");
    await user.click(screen.getByRole("button", { name: "Back to contact" }));
    expect(screen.getByLabelText("Email address")).toHaveValue("keeper@example.com");
  }, 15_000);

  it("stores a sanitized completed order before clearing the cart and navigating", async () => {
    const user = userEvent.setup();
    await renderCheckout();
    await reachReview(user);

    await user.click(screen.getByRole("button", { name: "Place order" }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/checkout/confirmation"));
    const order = useOrderStore.getState().latestOrder;
    expect(order).toMatchObject({
      contact: { email: "keeper@example.com" },
      payment: { brand: "visa", last4: "4242" },
      lines: [cartItem],
    });
    expect(useCartStore.getState().items).toEqual([]);
    expect(JSON.stringify(order)).not.toContain("4242 4242 4242 4242");
    expect(JSON.stringify(order)).not.toContain('"123"');
    expect(localStorage.getItem("heritagekeep-latest-order")).not.toContain("4242424242424242");
    expect(localStorage.getItem("heritagekeep-latest-order")).not.toContain('"123"');
  });

  it("blocks repeated order submissions", async () => {
    const user = userEvent.setup();
    const setLatestOrder = vi.fn(originalOrderActions.setLatestOrder);
    useOrderStore.setState({ setLatestOrder });
    await renderCheckout();
    await reachReview(user);
    const form = screen.getByRole("button", { name: "Place order" }).closest("form")!;

    fireEvent.submit(form);
    fireEvent.submit(form);

    await waitFor(() => expect(setLatestOrder).toHaveBeenCalledTimes(1));
    expect(push).toHaveBeenCalledTimes(1);
  });

  it("keeps the cart and offers recovery when order storage fails", async () => {
    const user = userEvent.setup();
    await renderCheckout();
    await reachReview(user);
    vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
      throw new Error("storage unavailable");
    });

    await user.click(screen.getByRole("button", { name: "Place order" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/could not save your order/i);
    expect(useCartStore.getState().items).toEqual([cartItem]);
    expect(useOrderStore.getState().latestOrder).toBeNull();
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Try placing order again" })).toBeEnabled();
  });

  it("restores the cart when clearing its persisted state fails", async () => {
    const user = userEvent.setup();
    await renderCheckout();
    await reachReview(user);
    const originalSetItem = Storage.prototype.setItem;
    let writes = 0;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, key, value) {
      writes += 1;
      if (writes === 2) throw new Error("cart storage unavailable");
      return originalSetItem.call(this, key, value);
    });

    await user.click(screen.getByRole("button", { name: "Place order" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/could not save your order/i);
    expect(useCartStore.getState().items).toEqual([cartItem]);
    expect(useOrderStore.getState().latestOrder).toBeNull();
    expect(push).not.toHaveBeenCalled();
    expect(progressStep("Review")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText(/•••• 4242/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try placing order again" })).toBeEnabled();
  });

  it("associates billing errors and focuses the first invalid billing field", async () => {
    const user = userEvent.setup();
    await renderCheckout();
    await completeContact(user);
    await completeShipping(user);
    await user.type(screen.getByLabelText("Name on card"), "Avery Keeper");
    await user.type(screen.getByLabelText("Card number"), "4242 4242 4242 4242");
    await user.type(screen.getByLabelText("Expiration date"), "12/99");
    await user.type(screen.getByLabelText("Security code"), "123");
    await user.click(screen.getByRole("checkbox", { name: "Billing address is the same as shipping" }));
    await user.type(screen.getByLabelText("First name"), "Avery");

    await user.click(screen.getByRole("button", { name: "Review order" }));

    const lastName = screen.getByLabelText("Last name");
    expect(await screen.findByText("Enter your last name.")).toHaveAttribute("role", "alert");
    expect(lastName).toHaveAttribute("aria-invalid", "true");
    expect(lastName).toHaveFocus();
  });

  it("does not flash the empty-cart state while persisted cart data hydrates", async () => {
    useCartStore.setState({ items: [] });
    localStorage.setItem(
      "heritagekeep-cart",
      JSON.stringify({ state: { items: [cartItem], isCartOpen: false }, version: 0 }),
    );
    render(<CheckoutPage />);

    expect(screen.queryByRole("heading", { name: /your cart is empty/i })).not.toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Checkout" })).toBeInTheDocument();
  });
});
