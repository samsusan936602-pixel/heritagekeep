"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import CheckoutProgress from "@/components/checkout/CheckoutProgress";
import ContactStep, { type ContactErrors } from "@/components/checkout/ContactStep";
import OrderSummary from "@/components/checkout/OrderSummary";
import PaymentStep, { type PaymentErrors, type PaymentValues } from "@/components/checkout/PaymentStep";
import ReviewStep from "@/components/checkout/ReviewStep";
import ShippingStep, { type ShippingErrors } from "@/components/checkout/ShippingStep";
import { US_STATES } from "@/components/checkout/us-states";
import { siteConfig } from "@/config/site";
import { createCompletedOrder } from "@/lib/commerce/order";
import { detectCardBrand, maskCard, normalizeCardNumber, passesLuhn, validateExpiry, validateSecurityCode } from "@/lib/commerce/payment";
import type { CheckoutContact, ShippingAddress } from "@/lib/commerce/types";
import { hydrateCustomerStore } from "@/lib/customer-store";
import { hydrateOrderStore, useOrderStore } from "@/lib/order-store";
import { useCartStore } from "@/lib/store";

const emptyAddress: ShippingAddress = {
  firstName: "",
  lastName: "",
  address: "",
  apartment: "",
  city: "",
  state: "",
  zip: "",
  country: "United States",
};

const emptyPayment: PaymentValues = {
  nameOnCard: "",
  cardNumber: "",
  expiry: "",
  securityCode: "",
  billingSameAsShipping: true,
  billingAddress: { ...emptyAddress },
};

function focusField(id: string) {
  queueMicrotask(() => document.getElementById(id)?.focus());
}

function validateContact(values: CheckoutContact): ContactErrors {
  const errors: ContactErrors = {};
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "Enter a valid email address.";
  return errors;
}

function validateShipping(values: ShippingAddress): ShippingErrors {
  const errors: ShippingErrors = {};
  if (!values.firstName.trim()) errors.firstName = "Enter your first name.";
  if (!values.lastName.trim()) errors.lastName = "Enter your last name.";
  if (!values.address.trim()) errors.address = "Enter your street address.";
  if (!values.city.trim()) errors.city = "Enter your city.";
  if (!US_STATES.includes(values.state as (typeof US_STATES)[number])) errors.state = "Select a valid state.";
  if (!/^\d{5}(?:-\d{4})?$/.test(values.zip.trim())) errors.zip = "Enter a valid US ZIP code.";
  return errors;
}

function validatePayment(values: PaymentValues): PaymentErrors {
  const errors: PaymentErrors = {};
  const digits = normalizeCardNumber(values.cardNumber);
  const brand = detectCardBrand(digits);
  if (!values.nameOnCard.trim()) errors.nameOnCard = "Enter the name shown on your card.";
  if (brand === "unknown" || !passesLuhn(digits)) errors.cardNumber = "Enter a valid card number.";
  const expiryError = validateExpiry(values.expiry);
  if (expiryError) errors.expiry = expiryError;
  const securityError = validateSecurityCode(values.securityCode, brand);
  if (securityError) errors.securityCode = securityError;
  if (!values.billingSameAsShipping) {
    const billingErrors = validateShipping(values.billingAddress);
    if (Object.keys(billingErrors).length > 0) errors.billing = billingErrors;
  }
  return errors;
}

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const setLatestOrder = useOrderStore((state) => state.setLatestOrder);
  const [hydrationStatus, setHydrationStatus] = useState<"loading" | "ready" | "error">("loading");
  const [currentStep, setCurrentStep] = useState(0);
  const [contact, setContact] = useState<CheckoutContact>({ email: "", phone: "" });
  const [shipping, setShipping] = useState<ShippingAddress>({ ...emptyAddress });
  const [payment, setPayment] = useState<PaymentValues>({ ...emptyPayment, billingAddress: { ...emptyAddress } });
  const [contactErrors, setContactErrors] = useState<ContactErrors>({});
  const [shippingErrors, setShippingErrors] = useState<ShippingErrors>({});
  const [paymentErrors, setPaymentErrors] = useState<PaymentErrors>({});
  const [submissionError, setSubmissionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionLocked = useRef(false);

  const hydrateCheckout = useCallback(async () => {
    setHydrationStatus("loading");
    try {
      await Promise.all([
        hydrateCustomerStore(),
        hydrateOrderStore(),
        useCartStore.persist.rehydrate(),
      ]);
      setHydrationStatus("ready");
    } catch {
      setHydrationStatus("error");
    }
  }, []);

  useEffect(() => {
    void hydrateCheckout();
  }, [hydrateCheckout]);

  const totals = useMemo(() => {
    const subtotalCents = items.reduce(
      (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
      0,
    );
    const shippingCents = subtotalCents >= Math.round(siteConfig.freeShippingThreshold * 100) ? 0 : 895;
    const taxCents = Math.round(subtotalCents * 0.08);
    return {
      subtotal: subtotalCents / 100,
      shipping: shippingCents / 100,
      tax: taxCents / 100,
      total: (subtotalCents + shippingCents + taxCents) / 100,
    };
  }, [items]);

  if (hydrationStatus === "loading") {
    return <div role="status" aria-live="polite" className="flex min-h-[60vh] items-center justify-center text-warm-gray">Preparing checkout…</div>;
  }

  if (hydrationStatus === "error") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-md text-center">
          <p role="alert" className="font-semibold text-walnut">We could not load your checkout.</p>
          <p className="mt-2 text-sm text-warm-gray">Your saved cart has not been changed. Try loading it again.</p>
          <button type="button" onClick={() => void hydrateCheckout()} className="btn-primary mt-5">Retry loading checkout</button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <h1 className="mb-2 font-display text-3xl font-bold text-walnut">Your cart is empty</h1>
          <p className="mb-6 text-warm-gray">Add items to your cart before checking out.</p>
          <Link href="/shop" className="btn-primary">Shop now</Link>
        </div>
      </div>
    );
  }

  const submitStep = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmissionError("");

    if (currentStep === 0) {
      const errors = validateContact(contact);
      setContactErrors(errors);
      if (errors.email) return focusField("checkout-email");
      setContact({ email: contact.email.trim().toLowerCase(), phone: contact.phone?.trim() || undefined });
      setCurrentStep(1);
      return;
    }

    if (currentStep === 1) {
      const errors = validateShipping(shipping);
      setShippingErrors(errors);
      const firstInvalid = (["firstName", "lastName", "address", "city", "state", "zip"] as const).find((field) => errors[field]);
      if (firstInvalid) return focusField(`shipping-${firstInvalid}`);
      setShipping({ ...shipping, firstName: shipping.firstName.trim(), lastName: shipping.lastName.trim(), address: shipping.address.trim(), apartment: shipping.apartment?.trim() || undefined, city: shipping.city.trim(), zip: shipping.zip.trim() });
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      const errors = validatePayment(payment);
      setPaymentErrors(errors);
      const firstInvalid = (["nameOnCard", "cardNumber", "expiry", "securityCode"] as const).find((field) => errors[field]);
      if (firstInvalid) {
        const ids = { nameOnCard: "payment-name", cardNumber: "payment-card", expiry: "payment-expiry", securityCode: "payment-security" };
        return focusField(ids[firstInvalid]);
      }
      if (errors.billing) {
        const firstInvalidBilling = (["firstName", "lastName", "address", "city", "state", "zip"] as const).find((field) => errors.billing?.[field]);
        if (firstInvalidBilling) return focusField(`billing-${firstInvalidBilling}`);
      }
      setCurrentStep(3);
      return;
    }

    if (submissionLocked.current) return;
    submissionLocked.current = true;
    setIsSubmitting(true);
    const previousOrder = useOrderStore.getState().latestOrder;
    const previousItems = items.map((item) => ({ ...item }));
    let orderAccepted = false;
    const digits = normalizeCardNumber(payment.cardNumber);
    const brand = detectCardBrand(digits);
    if (brand === "unknown") {
      submissionLocked.current = false;
      setIsSubmitting(false);
      setSubmissionError("Review your payment details and try again.");
      return;
    }

    try {
      const order = createCompletedOrder({
        contact,
        shippingAddress: shipping,
        payment: { brand, last4: digits.slice(-4) },
        lines: items.map((item) => ({ ...item })),
        totals,
      });
      setLatestOrder(order);
      orderAccepted = true;
      setPayment((current) => ({
        ...current,
        cardNumber: "",
        expiry: "",
        securityCode: "",
      }));
      clearCart();
      router.push("/checkout/confirmation");
    } catch {
      try {
        useOrderStore.setState({ latestOrder: previousOrder });
      } catch {
        // State is restored before persistence reports the unavailable storage.
      }
      try {
        useCartStore.setState({ items: previousItems });
      } catch {
        // Preserve the in-memory cart even when its storage remains unavailable.
      }
      submissionLocked.current = false;
      setIsSubmitting(false);
      if (orderAccepted) setCurrentStep(2);
      setSubmissionError("We could not save your order. Your cart is safe—please try again.");
    }
  };

  const back = () => {
    setSubmissionError("");
    setCurrentStep((step) => Math.max(0, step - 1));
  };

  const digits = normalizeCardNumber(payment.cardNumber);
  const brand = detectCardBrand(digits);

  return (
    <main className="min-h-screen bg-paper py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h1 className="mb-8 font-display text-4xl font-bold text-walnut md:text-5xl">Checkout</h1>
        <CheckoutProgress currentStep={currentStep} />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:items-start">
          <form onSubmit={submitStep} noValidate className="rounded-xl border border-parchment bg-paper p-5 sm:p-6 lg:col-span-2">
            {currentStep === 0 ? <ContactStep values={contact} errors={contactErrors} onChange={setContact} /> : null}
            {currentStep === 1 ? <ShippingStep values={shipping} errors={shippingErrors} onChange={setShipping} /> : null}
            {currentStep === 2 ? <PaymentStep values={payment} errors={paymentErrors} onChange={setPayment} /> : null}
            {currentStep === 3 && brand !== "unknown" ? <ReviewStep contact={contact} shipping={shipping} payment={{ brand, maskedNumber: maskCard(digits) }} /> : null}

            {submissionError ? <p role="alert" aria-live="assertive" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800">{submissionError}</p> : null}
            {isSubmitting ? <p role="status" aria-live="polite" className="mt-5 text-sm text-warm-gray">Placing your order…</p> : null}

            <div className="mt-6 flex items-center justify-between gap-4">
              {currentStep === 0 ? <Link href="/cart" className="btn-secondary">Back to cart</Link> : (
                <button type="button" onClick={back} className="btn-secondary">
                  {currentStep === 1 ? "Back to contact" : currentStep === 2 ? "Back to shipping" : "Back to payment"}
                </button>
              )}
              <button type="submit" disabled={isSubmitting} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
                {currentStep === 0 ? "Continue to shipping" : currentStep === 1 ? "Continue to payment" : currentStep === 2 ? "Review order" : submissionError ? "Try placing order again" : "Place order"}
              </button>
            </div>
          </form>
          <OrderSummary lines={items} totals={totals} />
        </div>
      </div>
    </main>
  );
}
