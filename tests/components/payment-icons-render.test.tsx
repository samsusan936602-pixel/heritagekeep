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

describe("PaymentIcons real SVG output", () => {
  it("renders all seven accessible react-icons marks without SVG text", () => {
    const { container } = render(<PaymentIcons />);

    expect(
      screen.getByRole("group", { name: "Accepted payment methods" }),
    ).toBeInTheDocument();

    const icons = screen.getAllByRole("img");
    expect(icons).toHaveLength(7);
    paymentBrands.forEach((brand) => {
      expect(screen.getByRole("img", { name: brand })).toBeInTheDocument();
    });
    icons.forEach((icon) => {
      expect(icon.tagName).toBe("svg");
      expect(icon.querySelectorAll("path").length).toBeGreaterThan(0);
    });
    expect(container.querySelectorAll("svg text")).toHaveLength(0);
  });

  it.each([
    ["compact", "h-8", "w-12"],
    ["checkout", "h-11", "w-16"],
  ] as const)("uses the %s wrapper dimensions", (variant, height, width) => {
    const { container } = render(<PaymentIcons variant={variant} />);

    const wrappers = Array.from(container.querySelectorAll("svg"), (icon) =>
      icon.parentElement,
    );
    expect(wrappers).toHaveLength(7);
    wrappers.forEach((wrapper) => {
      expect(wrapper).toHaveClass(height, width);
    });
  });
});
