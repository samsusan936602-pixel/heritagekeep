export interface CustomerSession {
  name: string;
  email: string;
}

export interface CheckoutContact {
  email: string;
  phone?: string;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  address: string;
  apartment?: string;
  city: string;
  state: string;
  zip: string;
  country: "United States";
}

export type CardBrand = "visa" | "mastercard" | "amex" | "discover";

export interface PaymentSummary {
  brand: CardBrand;
  last4: string;
}

export interface OrderLine {
  productId: string;
  slug: string;
  title: string;
  price: number;
  image: string;
  variantId: string;
  variantTitle: string;
  quantity: number;
}

export interface OrderTotals {
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface CompletedOrder {
  /** Client-facing reference only; never use this value for authentication or as a unique primary key. */
  id: string;
  createdAt: string;
  contact: CheckoutContact;
  shippingAddress: ShippingAddress;
  payment: PaymentSummary;
  lines: OrderLine[];
  totals: OrderTotals;
}
