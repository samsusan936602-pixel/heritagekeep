import type { CompletedOrder } from "./types";

export type CompletedOrderInput = Pick<
  CompletedOrder,
  "contact" | "shippingAddress" | "payment" | "lines" | "totals"
>;

export interface OrderCreationDependencies {
  clock?: () => Date;
  randomBytes?: (length: number) => Uint8Array;
}

function defaultRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}

function formatToken(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 6)
    .toUpperCase();
}

export function createCompletedOrder(
  input: CompletedOrderInput,
  dependencies: OrderCreationDependencies = {},
): CompletedOrder {
  const now = (dependencies.clock ?? (() => new Date()))();
  const bytes = (dependencies.randomBytes ?? defaultRandomBytes)(3);

  return {
    // This readable reference is for customer communication, not identity or authorization.
    id: `HK-${formatDate(now)}-${formatToken(bytes)}`,
    createdAt: now.toISOString(),
    contact: { ...input.contact },
    shippingAddress: { ...input.shippingAddress },
    payment: {
      brand: input.payment.brand,
      last4: input.payment.last4,
    },
    lines: input.lines.map((line) => ({ ...line })),
    totals: { ...input.totals },
  };
}
