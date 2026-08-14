import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ConfirmationPage from "@/app/checkout/confirmation/page";
import type { CompletedOrder } from "@/lib/commerce/types";
import { useOrderStore } from "@/lib/order-store";

const completedOrder: CompletedOrder = {
  id: "HK-20260814-ABCDEF",
  createdAt: "2026-08-14T00:00:00.000Z",
  contact: { email: "avery@example.com", phone: "302-555-0142" },
  shippingAddress: {
    firstName: "Avery",
    lastName: "Keeper",
    address: "42 Archive Lane",
    apartment: "Suite 7",
    city: "Dover",
    state: "DE",
    zip: "19901",
    country: "United States",
  },
  payment: { brand: "visa", last4: "4242" },
  lines: [
    {
      productId: "product-1",
      slug: "archival-print",
      title: "Archival Print Box",
      price: 42,
      image: "/images/products/blackphotoboxremovablelid-5b6ab067.jpg",
      variantId: "variant-1",
      variantTitle: "Walnut · Large",
      quantity: 2,
    },
    {
      productId: "product-2",
      slug: "binding-tape",
      title: "Binding Tape",
      price: 8.5,
      image: "/images/products/bindingtape-0ab9d6b9.jpg",
      variantId: "variant-2",
      variantTitle: "Linen",
      quantity: 1,
    },
  ],
  totals: { subtotal: 92.5, shipping: 8.95, tax: 7.4, total: 108.85 },
};

function persistOrder(order: CompletedOrder | null) {
  localStorage.setItem(
    "heritagekeep-latest-order",
    JSON.stringify({ state: { latestOrder: order }, version: 0 }),
  );
}

describe("order confirmation", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useOrderStore.setState({ latestOrder: null, hasHydrated: false });
    useOrderStore.persist.clearStorage();
  });

  it("hydrates and presents the complete, stable order receipt", async () => {
    persistOrder(completedOrder);
    const firstRender = render(<ConfirmationPage />);

    expect(screen.getByRole("status")).toHaveTextContent(/loading your order/i);
    expect(screen.queryByText(completedOrder.id)).not.toBeInTheDocument();

    expect(
      await screen.findByRole("heading", { name: /order confirmed/i, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText(completedOrder.id)).toBeInTheDocument();
    expect(screen.getByText("avery@example.com")).toBeInTheDocument();

    const shipping = screen.getByRole("region", { name: /shipping address/i });
    expect(shipping).toHaveTextContent("Avery Keeper");
    expect(shipping).toHaveTextContent("42 Archive Lane");
    expect(shipping).toHaveTextContent("Suite 7");
    expect(shipping).toHaveTextContent("Dover, DE 19901");
    expect(shipping).toHaveTextContent("United States");

    const items = screen.getByRole("list", { name: /order items/i });
    expect(within(items).getAllByRole("listitem")).toHaveLength(2);
    expect(within(items).getByText("Archival Print Box")).toBeInTheDocument();
    expect(within(items).getByText("Binding Tape")).toBeInTheDocument();
    expect(within(items).getAllByRole("img")).toHaveLength(2);
    expect(within(items).getAllByRole("img")[0]).toHaveAttribute(
      "src",
      expect.stringContaining("blackphotoboxremovablelid-5b6ab067.jpg"),
    );

    const totals = screen.getByRole("group", { name: /order totals/i });
    expect(totals).toHaveTextContent("Subtotal$92.50");
    expect(totals).toHaveTextContent("Shipping$8.95");
    expect(totals).toHaveTextContent("Tax$7.40");
    expect(totals).toHaveTextContent("Total$108.85");
    expect(screen.getByText(/visa ending in 4242/i)).toBeInTheDocument();
    expect(screen.queryByText(/4242 4242/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /continue shopping/i })).toHaveAttribute(
      "href",
      "/shop",
    );
    expect(screen.getByRole("link", { name: /home/i })).toHaveAttribute("href", "/");

    firstRender.unmount();
    useOrderStore.setState({ latestOrder: null, hasHydrated: false });
    persistOrder(completedOrder);
    render(<ConfirmationPage />);

    await screen.findByRole("heading", { name: /order confirmed/i, level: 1 });
    expect(screen.getByText(completedOrder.id)).toBeInTheDocument();
    expect(screen.getByText("avery@example.com")).toBeInTheDocument();
  });

  it("shows a useful recovery state only after hydration finds no order", async () => {
    persistOrder(null);
    render(<ConfirmationPage />);

    expect(screen.getByRole("status")).toHaveTextContent(/loading your order/i);
    expect(
      await screen.findByRole("heading", { name: /order details unavailable/i, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /return to shop/i })).toHaveAttribute("href", "/shop");
    expect(screen.queryByText(/registered email/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/^HK-/)).not.toBeInTheDocument();
  });

  it("offers a retry when browser storage hydration fails without showing an empty order", async () => {
    persistOrder(completedOrder);
    const originalRehydrate = useOrderStore.persist.rehydrate.bind(useOrderStore.persist);
    const rehydrate = vi
      .spyOn(useOrderStore.persist, "rehydrate")
      .mockRejectedValueOnce(new Error("storage unavailable"))
      .mockImplementation(originalRehydrate);
    render(<ConfirmationPage />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/could not load your order/i);
    expect(alert).not.toHaveTextContent(/browser|storage/i);
    expect(
      screen.queryByRole("heading", { name: /order details unavailable/i }),
    ).not.toBeInTheDocument();

    await act(async () => fireEvent.click(screen.getByRole("button", { name: /try again/i })));

    await waitFor(() => expect(rehydrate).toHaveBeenCalledTimes(2));
    expect(
      await screen.findByRole("heading", { name: /order confirmed/i, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText(completedOrder.id)).toBeInTheDocument();
  });
});
