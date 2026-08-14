"use client";

import { AlertCircle, Check, CreditCard, Mail, MapPin, PackageCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import type { CardBrand } from "@/lib/commerce/types";
import { hydrateOrderStore, useOrderStore } from "@/lib/order-store";
import { formatPrice } from "@/lib/utils";

const cardBrandNames: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  discover: "Discover",
};

type HydrationStatus = "loading" | "ready" | "error";

export default function ConfirmationPage() {
  const latestOrder = useOrderStore((state) => state.latestOrder);
  const hasHydrated = useOrderStore((state) => state.hasHydrated);
  const [hydrationStatus, setHydrationStatus] = useState<HydrationStatus>(
    hasHydrated ? "ready" : "loading",
  );

  const loadOrder = useCallback(async () => {
    setHydrationStatus("loading");
    try {
      await hydrateOrderStore();
      setHydrationStatus("ready");
    } catch {
      setHydrationStatus("error");
    }
  }, []);

  useEffect(() => {
    if (useOrderStore.getState().hasHydrated) {
      setHydrationStatus("ready");
      return;
    }
    void loadOrder();
  }, [loadOrder]);

  if (hydrationStatus === "error") {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-paper px-4 py-20">
        <section className="w-full max-w-lg rounded-2xl border border-parchment bg-white p-8 text-center shadow-sm">
          <AlertCircle aria-hidden="true" className="mx-auto mb-5 h-12 w-12 text-gold-dark" />
          <h1 className="font-display text-3xl font-bold text-walnut">We couldn&apos;t load your order</h1>
          <p role="alert" className="mt-3 text-warm-gray">
            We could not load your order. Your confirmation is still safe; check your browser storage and try again.
          </p>
          <button type="button" onClick={() => void loadOrder()} className="btn-primary mt-7">
            Try Again
          </button>
        </section>
      </main>
    );
  }

  if (hydrationStatus === "loading" || !hasHydrated) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-paper px-4 py-20">
        <div role="status" className="text-center text-warm-gray">
          <span className="mx-auto mb-4 block h-9 w-9 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          Loading your order…
        </div>
      </main>
    );
  }

  if (!latestOrder) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-paper px-4 py-20">
        <section className="w-full max-w-lg rounded-2xl border border-parchment bg-white p-8 text-center shadow-sm">
          <PackageCheck aria-hidden="true" className="mx-auto mb-5 h-12 w-12 text-gold-dark" />
          <h1 className="font-display text-3xl font-bold text-walnut">Order details unavailable</h1>
          <p className="mt-3 text-warm-gray">
            We couldn&apos;t find a recent order on this device. You can return to the shop or contact us if you need help.
          </p>
          <Link href="/shop" className="btn-primary mt-7 inline-flex">
            Return to Shop
          </Link>
        </section>
      </main>
    );
  }

  const { contact, id, lines, payment, shippingAddress, totals } = latestOrder;

  return (
    <main className="min-h-screen bg-paper px-4 py-12 sm:px-6 lg:py-20">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-sage text-white shadow-sm">
            <Check aria-hidden="true" className="h-8 w-8" strokeWidth={2.5} />
          </div>
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-sage-dark">Thank you</p>
          <h1 className="font-display text-4xl font-bold text-walnut sm:text-5xl">Order Confirmed</h1>
          <p className="mx-auto mt-3 max-w-2xl text-warm-gray">
            Your preservation supplies are reserved. We sent the receipt and delivery updates to <span>{contact.email}</span>.
          </p>
        </header>

        <div className="grid gap-7 lg:grid-cols-[minmax(0,1.45fr)_minmax(20rem,0.8fr)] lg:items-start">
          <section aria-labelledby="items-heading" className="rounded-2xl border border-parchment bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-parchment pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Order number</p>
                <p className="mt-1 font-mono text-sm font-semibold text-walnut">{id}</p>
              </div>
              <h2 id="items-heading" className="font-display text-2xl font-bold text-walnut">
                Your order
              </h2>
            </div>

            <ul aria-label="Order items" className="divide-y divide-parchment">
              {lines.map((line) => (
                <li key={line.variantId} className="flex gap-4 py-5">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-parchment bg-paper sm:h-24 sm:w-24">
                    <Image src={line.image} alt={line.title} fill sizes="96px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-semibold text-walnut">{line.title}</h3>
                    <p className="mt-1 text-sm text-warm-gray">{line.variantTitle}</p>
                    <p className="mt-2 text-sm text-warm-gray">Quantity: {line.quantity}</p>
                  </div>
                  <p className="shrink-0 font-semibold text-espresso">{formatPrice(line.price * line.quantity)}</p>
                </li>
              ))}
            </ul>

            <dl role="group" aria-label="Order totals" className="ml-auto mt-2 max-w-sm space-y-3 border-t border-parchment pt-5 text-sm">
              <div className="flex justify-between gap-8"><dt className="text-warm-gray">Subtotal</dt><dd className="font-semibold">{formatPrice(totals.subtotal)}</dd></div>
              <div className="flex justify-between gap-8"><dt className="text-warm-gray">Shipping</dt><dd className="font-semibold">{formatPrice(totals.shipping)}</dd></div>
              <div className="flex justify-between gap-8"><dt className="text-warm-gray">Tax</dt><dd className="font-semibold">{formatPrice(totals.tax)}</dd></div>
              <div className="flex justify-between gap-8 border-t border-parchment pt-3 text-lg"><dt className="font-bold text-walnut">Total</dt><dd className="font-bold text-walnut">{formatPrice(totals.total)}</dd></div>
            </dl>
          </section>

          <div className="space-y-5">
            <section aria-label="Shipping address" className="rounded-2xl border border-parchment bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-walnut">
                <MapPin aria-hidden="true" className="h-5 w-5 text-gold-dark" /> Shipping address
              </h2>
              <address className="mt-4 space-y-1 not-italic text-sm leading-relaxed text-warm-gray">
                <p className="font-semibold text-espresso">{shippingAddress.firstName} {shippingAddress.lastName}</p>
                <p>{shippingAddress.address}</p>
                {shippingAddress.apartment ? <p>{shippingAddress.apartment}</p> : null}
                <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.zip}</p>
                <p>{shippingAddress.country}</p>
              </address>
            </section>

            <section aria-labelledby="payment-heading" className="rounded-2xl border border-parchment bg-white p-6 shadow-sm">
              <h2 id="payment-heading" className="flex items-center gap-2 font-display text-xl font-bold text-walnut">
                <CreditCard aria-hidden="true" className="h-5 w-5 text-gold-dark" /> Payment
              </h2>
              <p className="mt-4 text-sm text-warm-gray">{cardBrandNames[payment.brand]} ending in {payment.last4}</p>
            </section>

            <section aria-labelledby="updates-heading" className="rounded-2xl bg-parchment/60 p-6">
              <h2 id="updates-heading" className="flex items-center gap-2 font-display text-xl font-bold text-walnut">
                <Mail aria-hidden="true" className="h-5 w-5 text-gold-dark" /> What happens next
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-warm-gray">
                We&apos;ll email you when your order ships, along with tracking details.
              </p>
            </section>
          </div>
        </div>

        <nav aria-label="Order confirmation actions" className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/shop" className="btn-primary text-center">Continue Shopping</Link>
          <Link href="/" className="btn-secondary text-center">Home</Link>
        </nav>
      </div>
    </main>
  );
}
