import Image from "next/image";

import PaymentIcons from "@/components/payment/PaymentIcons";
import type { OrderLine, OrderTotals } from "@/lib/commerce/types";
import { formatPrice } from "@/lib/utils";

export default function OrderSummary({ lines, totals }: { lines: OrderLine[]; totals: OrderTotals }) {
  return (
    <aside aria-labelledby="order-summary-heading" className="rounded-xl bg-parchment/50 p-6 lg:sticky lg:top-24">
      <h2 id="order-summary-heading" className="font-display text-xl font-bold text-walnut">Order summary</h2>
      <ul className="my-4 space-y-3">
        {lines.map((line) => (
          <li key={line.variantId} className="flex items-center gap-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-paper">
              <Image src={line.image} alt="" fill sizes="56px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-espresso">{line.title}</p>
              <p className="text-xs text-warm-gray">{line.variantTitle} · Qty {line.quantity}</p>
            </div>
            <p className="text-sm font-semibold text-walnut">{formatPrice(line.price * line.quantity)}</p>
          </li>
        ))}
      </ul>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-warm-gray">Subtotal</dt><dd className="font-semibold">{formatPrice(totals.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-warm-gray">Shipping</dt><dd className="font-semibold">{totals.shipping === 0 ? "FREE" : formatPrice(totals.shipping)}</dd></div>
        <div className="flex justify-between"><dt className="text-warm-gray">Tax (est.)</dt><dd className="font-semibold">{formatPrice(totals.tax)}</dd></div>
        <div className="mt-2 flex justify-between border-t border-warm-gray/20 pt-3"><dt className="font-bold text-walnut">Total</dt><dd className="text-lg font-bold text-walnut">{formatPrice(totals.total)}</dd></div>
      </dl>
      <PaymentIcons variant="checkout" className="mt-5" />
    </aside>
  );
}
