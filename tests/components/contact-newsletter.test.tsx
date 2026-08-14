import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import ContactContent from "@/app/contact/ContactContent";
import Newsletter from "@/components/sections/Newsletter";

beforeAll(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

describe("frontend-only contact actions", () => {
  it("prepares a real email request without claiming a newsletter subscription", () => {
    render(<Newsletter />);

    fireEvent.change(screen.getByLabelText("Email address for updates"), {
      target: { value: "keeper@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Prepare request" }));

    const link = screen.getByRole("link", { name: "Open email app" });
    expect(link).toHaveAttribute("href", expect.stringMatching(/^mailto:support@heritagekeep\.com\?/));
    expect(link).toHaveAttribute("href", expect.stringContaining("keeper%40example.com"));
    expect(screen.getByRole("status")).toHaveTextContent(/complete your request in your email app/i);
    expect(screen.queryByText(/subscrib|discount code|message sent/i)).not.toBeInTheDocument();
  });

  it("prepares the contact message in an email client without claiming it was sent", () => {
    render(<ContactContent />);

    fireEvent.change(screen.getByLabelText("Your Name"), { target: { value: "Avery Keeper" } });
    fireEvent.change(screen.getByLabelText("Email Address"), { target: { value: "avery@example.com" } });
    fireEvent.change(screen.getByLabelText("Subject"), { target: { value: "Order question" } });
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Please help with my order." } });
    fireEvent.click(screen.getByRole("button", { name: "Prepare message" }));

    const link = screen.getByRole("link", { name: "Open email app" });
    expect(link).toHaveAttribute("href", expect.stringContaining("subject=Order%20question"));
    expect(link).toHaveAttribute("href", expect.stringContaining("Avery%20Keeper"));
    expect(screen.getByRole("status")).toHaveTextContent(/review and send it from your email app/i);
    expect(screen.queryByText(/message sent/i)).not.toBeInTheDocument();
  });
});
