import { Lock } from "lucide-react";

import type { CardBrand, CheckoutContact, ShippingAddress } from "@/lib/commerce/types";

type ReviewStepProps = {
  contact: CheckoutContact;
  shipping: ShippingAddress;
  payment: { brand: CardBrand; maskedNumber: string };
};

const brandNames: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  discover: "Discover",
};

export default function ReviewStep({ contact, shipping, payment }: ReviewStepProps) {
  return (
    <section aria-labelledby="review-heading" className="space-y-4">
      <h2 id="review-heading" className="font-display text-xl font-bold text-walnut">Review your order</h2>
      <div className="rounded-xl bg-parchment/30 p-4">
        <h3 className="text-sm font-semibold text-walnut">Contact</h3>
        <p className="mt-1 text-sm text-warm-gray">{contact.email}</p>
        {contact.phone ? <p className="text-sm text-warm-gray">{contact.phone}</p> : null}
      </div>
      <div className="rounded-xl bg-parchment/30 p-4">
        <h3 className="text-sm font-semibold text-walnut">Ship to</h3>
        <address className="mt-1 text-sm not-italic text-warm-gray">
          {shipping.firstName} {shipping.lastName}<br />
          {shipping.address}{shipping.apartment ? `, ${shipping.apartment}` : ""}<br />
          {shipping.city}, {shipping.state} {shipping.zip}<br />
          {shipping.country}
        </address>
      </div>
      <div className="rounded-xl bg-parchment/30 p-4">
        <h3 className="text-sm font-semibold text-walnut">Payment</h3>
        <p className="mt-1 text-sm text-warm-gray">{brandNames[payment.brand]} {payment.maskedNumber}</p>
      </div>
      <p className="flex items-center gap-2 text-sm text-warm-gray"><Lock aria-hidden="true" size={16} className="text-sage" /> Secure checkout</p>
    </section>
  );
}
