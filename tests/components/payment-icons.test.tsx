import type { SVGProps } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-icons/si", async () => {
  const { createElement } = await import("react");
  const stubIcon = (brand: string) => (props: SVGProps<SVGSVGElement>) =>
    createElement("svg", {
      ...props,
      "data-source": "react-icons/si",
      "data-brand": brand,
    });

  return {
    SiVisa: stubIcon("Visa"),
    SiMastercard: stubIcon("Mastercard"),
    SiAmericanexpress: stubIcon("American Express"),
    SiPaypal: stubIcon("PayPal"),
    SiApplepay: stubIcon("Apple Pay"),
    SiGooglepay: stubIcon("Google Pay"),
    SiDiscover: stubIcon("Discover"),
  };
});

import PaymentIcons from "@/components/payment/PaymentIcons";

const paymentBrands = [
  { name: "Visa", colorClass: "text-[#1A1F71]" },
  { name: "Mastercard", colorClass: "text-[#EB001B]" },
  { name: "American Express", colorClass: "text-[#2E77BC]" },
  { name: "PayPal", colorClass: "text-[#003087]" },
  { name: "Apple Pay", colorClass: "text-[#000000]" },
  { name: "Google Pay", colorClass: "text-[#4285F4]" },
  { name: "Discover", colorClass: "text-[#FF6000]" },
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
    paymentBrands.forEach(({ name, colorClass }) => {
      const icon = screen.getByRole("img", { name });
      expect(icon).toHaveAttribute("data-source", "react-icons/si");
      expect(icon).toHaveAttribute("data-brand", name);
      expect(icon).toHaveClass(colorClass);
      expect(icon.parentElement).toHaveClass(
        "bg-white",
        "border",
        "border-parchment",
        "rounded-md",
        "shadow-sm",
      );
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
