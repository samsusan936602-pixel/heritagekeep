import { describe, expect, it } from "vitest";

import {
  detectCardBrand,
  maskCard,
  normalizeCardNumber,
  passesLuhn,
  validateExpiry,
  validateSecurityCode,
} from "@/lib/commerce/payment";

describe("payment validation", () => {
  describe("normalizeCardNumber", () => {
    it("removes spaces and hyphens from a formatted card number", () => {
      expect(normalizeCardNumber(" 4242-4242 4242-4242 ")).toBe(
        "4242424242424242",
      );
    });

    it("keeps unsupported characters so validation can reject them", () => {
      expect(normalizeCardNumber("4242x4242")).toBe("4242x4242");
    });
  });

  describe("detectCardBrand", () => {
    it.each([
      ["4242424242424242", "visa"],
      ["5555555555554444", "mastercard"],
      ["2221000000000009", "mastercard"],
      ["2720990000000007", "mastercard"],
      ["378282246310005", "amex"],
      ["6011111111111117", "discover"],
      ["6440000000000000", "discover"],
      ["6221260000000000", "discover"],
      ["6229250000000000", "discover"],
    ] as const)("detects %s as %s", (number, brand) => {
      expect(detectCardBrand(number)).toBe(brand);
    });

    it.each([
      "",
      "4242",
      "424242424242424x",
      "1111111111111111",
      "2220000000000000",
      "2721000000000000",
      "6221250000000000",
      "6229260000000000",
    ])("returns unknown for unsupported or malformed number %s", (number) => {
      expect(detectCardBrand(number)).toBe("unknown");
    });
  });

  describe("passesLuhn", () => {
    it.each([
      "4242424242424242",
      "5555555555554444",
      "378282246310005",
      "6011111111111117",
    ])("accepts a checksum-valid card number %s", (number) => {
      expect(passesLuhn(number)).toBe(true);
    });

    it.each([
      "4242424242424241",
      "4242x424242424242",
      "4242",
      "42424242424242424242",
      "0000000000000000",
      "1111111111111111",
    ])("rejects invalid card number %s", (number) => {
      expect(passesLuhn(number)).toBe(false);
    });
  });

  describe("validateExpiry", () => {
    const now = new Date(2026, 7, 14);

    it("accepts the current month and future dates", () => {
      expect(validateExpiry("08/26", now)).toBeNull();
      expect(validateExpiry("09/26", now)).toBeNull();
      expect(validateExpiry("01/27", now)).toBeNull();
    });

    it("rejects an expired month with corrective guidance", () => {
      expect(validateExpiry("07/26", now)).toBe(
        "Enter an expiration date that has not passed.",
      );
    });

    it.each(["8/26", "08-26", "08/2026", "", "ab/cd"])(
      "rejects malformed expiration date %s",
      (value) => {
        expect(validateExpiry(value, now)).toBe(
          "Enter the expiration date as MM/YY.",
        );
      },
    );

    it.each(["00/27", "13/27"])("rejects invalid month %s", (value) => {
      expect(validateExpiry(value, now)).toBe(
        "Enter a month from 01 through 12.",
      );
    });
  });

  describe("validateSecurityCode", () => {
    it("accepts exactly three digits for non-Amex cards", () => {
      expect(validateSecurityCode("123", "visa")).toBeNull();
      expect(validateSecurityCode("123", "mastercard")).toBeNull();
      expect(validateSecurityCode("123", "discover")).toBeNull();
      expect(validateSecurityCode("123", "unknown")).toBeNull();
    });

    it("accepts exactly four digits for Amex", () => {
      expect(validateSecurityCode("1234", "amex")).toBeNull();
    });

    it.each(["12", "1234", "12x"])(
      "rejects invalid non-Amex security code %s",
      (value) => {
        expect(validateSecurityCode(value, "visa")).toBe(
          "Enter the 3-digit security code from the back of your card.",
        );
      },
    );

    it.each(["123", "12345", "12x4"])(
      "rejects invalid Amex security code %s",
      (value) => {
        expect(validateSecurityCode(value, "amex")).toBe(
          "Enter the 4-digit security code from the front of your card.",
        );
      },
    );
  });

  describe("maskCard", () => {
    it("reveals only the final four digits", () => {
      expect(maskCard("4242424242424242")).toBe("•••• 4242");
      expect(maskCard("378282246310005")).toBe("•••• 0005");
    });

    it("does not reveal short or malformed values", () => {
      expect(maskCard("123")).toBe("••••");
      expect(maskCard("4242x4242")).toBe("••••");
    });
  });
});
