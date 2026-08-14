import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import PaymentIcons from "@/components/payment/PaymentIcons";

const paymentBrands = [
  "Visa",
  "Mastercard",
  "American Express",
  "PayPal",
  "Apple Pay",
  "Google Pay",
  "Discover",
];

function paymentCardClasses(container: HTMLElement) {
  return Array.from(container.querySelectorAll("svg"), (icon) =>
    icon.parentElement?.className,
  );
}

describe("PaymentIcons", () => {
  it("renders seven accessible brand icons in one labelled, wrapping group", () => {
    const { container } = render(<PaymentIcons className="payment-row" />);

    const group = screen.getByRole("group", { name: "Accepted payment methods" });
    expect(group).toHaveClass("payment-row", "flex-wrap");
    expect(screen.getAllByRole("group", { name: "Accepted payment methods" })).toHaveLength(1);
    expect(screen.getAllByRole("img")).toHaveLength(7);
    paymentBrands.forEach((brand) => {
      expect(screen.getByRole("img", { name: brand })).toBeInTheDocument();
    });
    expect(container.querySelectorAll("svg text")).toHaveLength(0);

    const cardClasses = paymentCardClasses(container);
    expect(new Set(cardClasses).size).toBe(1);
    expect(cardClasses[0]).toContain("h-8");
    expect(cardClasses[0]).toContain("w-12");
  });

  it("uses larger, consistently sized cards for checkout", () => {
    const { container } = render(<PaymentIcons variant="checkout" />);

    const group = screen.getByRole("group", { name: "Accepted payment methods" });
    expect(group).toHaveClass("flex-wrap", "gap-3");

    const cardClasses = paymentCardClasses(container);
    expect(cardClasses).toHaveLength(7);
    expect(new Set(cardClasses).size).toBe(1);
    expect(cardClasses[0]).toContain("h-11");
    expect(cardClasses[0]).toContain("w-16");
  });
});
