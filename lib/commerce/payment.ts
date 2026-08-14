import type { CardBrand } from "@/lib/commerce/types";

const CARD_NUMBER_LENGTH = /^\d{12,19}$/;

export function normalizeCardNumber(value: string): string {
  return value.replace(/[\s-]+/g, "");
}

export function detectCardBrand(digits: string): CardBrand | "unknown" {
  if (!/^\d+$/.test(digits)) {
    return "unknown";
  }

  if (/^4(?:\d{12}|\d{15}|\d{18})$/.test(digits)) {
    return "visa";
  }

  if (digits.length === 16) {
    const firstTwo = Number(digits.slice(0, 2));
    const firstFour = Number(digits.slice(0, 4));

    if (
      (firstTwo >= 51 && firstTwo <= 55) ||
      (firstFour >= 2221 && firstFour <= 2720)
    ) {
      return "mastercard";
    }
  }

  if (/^3[47]\d{13}$/.test(digits)) {
    return "amex";
  }

  if (digits.length >= 16 && digits.length <= 19) {
    const firstThree = Number(digits.slice(0, 3));
    const firstSix = Number(digits.slice(0, 6));

    if (
      digits.startsWith("6011") ||
      digits.startsWith("65") ||
      (firstThree >= 644 && firstThree <= 649) ||
      (firstSix >= 622126 && firstSix <= 622925)
    ) {
      return "discover";
    }
  }

  return "unknown";
}

export function passesLuhn(digits: string): boolean {
  if (!CARD_NUMBER_LENGTH.test(digits) || /^(\d)\1+$/.test(digits)) {
    return false;
  }

  let sum = 0;
  let doubleDigit = false;

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);

    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    doubleDigit = !doubleDigit;
  }

  return sum % 10 === 0;
}

export function validateExpiry(value: string, now = new Date()): string | null {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);

  if (!match) {
    return "Enter the expiration date as MM/YY.";
  }

  const month = Number(match[1]);
  if (month < 1 || month > 12) {
    return "Enter a month from 01 through 12.";
  }

  const year = 2000 + Number(match[2]);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return "Enter an expiration date that has not passed.";
  }

  return null;
}

export function validateSecurityCode(
  value: string,
  brand: CardBrand | "unknown",
): string | null {
  if (brand === "amex") {
    return /^\d{4}$/.test(value)
      ? null
      : "Enter the 4-digit security code from the front of your card.";
  }

  return /^\d{3}$/.test(value)
    ? null
    : "Enter the 3-digit security code from the back of your card.";
}

export function maskCard(digits: string): string {
  return CARD_NUMBER_LENGTH.test(digits) ? `•••• ${digits.slice(-4)}` : "••••";
}
