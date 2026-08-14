import type { Metadata } from "next";
import Link from "next/link";
import { companyInfo, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "Refund policy for HeritageKeep. Refund process, timelines, and conditions.",
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-8">Refund Policy</h1>
        <div className="prose prose-sm text-warm-gray max-w-none">
          <p className="text-sm text-warm-gray mb-4">Last updated: August 12, 2026</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Refund Eligibility</h2>
          <p className="mb-4">Refunds are available for items returned within our 7-day return window, subject to the conditions outlined in our <Link href="/policies/returns">Returns Policy</Link>. To be eligible for a refund, items must be unused, in their original condition, and in their original packaging.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Refund Process</h2>
          <ol className="list-decimal pl-6 space-y-2 mb-4">
            <li>Request a Return Authorization (RA) number by contacting {companyInfo.email}.</li>
            <li>Ship the item(s) back to us with the RA number clearly marked on the package.</li>
            <li>We will inspect the returned item(s) within 2-3 business days of receipt.</li>
            <li>Once approved, the refund will be processed to the original payment method within 5-7 business days.</li>
          </ol>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Refund Timeline</h2>
          <p className="mb-4">The time it takes for a refund to appear in your account depends on your payment method and bank:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>Credit/Debit Cards: 5-7 business days after approval</li>
            <li>PayPal: 3-5 business days after approval</li>
            <li>Apple Pay/Google Pay: 5-7 business days after approval</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Partial Refunds</h2>
          <p className="mb-4">In certain cases, partial refunds may be issued for:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>Items returned with minor damage not caused by the customer</li>
            <li>Items returned without original packaging (at our discretion)</li>
            <li>Orders where only some items are being returned</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Order Cancellations</h2>
          <p className="mb-4">Orders can be cancelled for a full refund if cancelled within 2 hours of placing the order. If the order has already shipped, you will need to follow the return process once you receive the item.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Shipping Fee Refunds</h2>
          <p className="mb-4">Original shipping charges are non-refundable unless the return is due to a defective product or an error on our part. Return shipping costs are the responsibility of the customer unless the return is due to our error.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Contact Us</h2>
          <p className="mb-4">For refund-related questions, please contact us:</p>
          <p className="mb-1">{companyInfo.dbaName}</p>
          <p className="mb-1">Email: {companyInfo.email}</p>
          {companyInfo.phone ? <p className="mb-1">Phone: {companyInfo.phone}</p> : null}
          <p>{companyInfo.address}</p>
        </div>
      </div>
    </div>
  );
}
