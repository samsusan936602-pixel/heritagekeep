import type { Metadata } from "next";
import Link from "next/link";
import { companyInfo, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "Returns policy for HeritageKeep. 7-day return window for archival supplies.",
};

export default function ReturnsPolicyPage() {
  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-8">Returns Policy</h1>
        <div className="prose prose-sm text-warm-gray max-w-none">
          <p className="text-sm text-warm-gray mb-4">Last updated: August 12, 2026</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">7-Day Return Window</h2>
          <p className="mb-4">We want you to be completely satisfied with your purchase. If you are not satisfied, you may return any item within <strong>7 days</strong> from the date of delivery for a full refund. Items must be unused, in their original condition, and in the original packaging.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">How to Initiate a Return</h2>
          <ol className="list-decimal pl-6 space-y-2 mb-4">
            <li>Contact us at {companyInfo.email} within 7 days of receiving your order to request a Return Authorization (RA) number.</li>
            <li>Include your order number, the item(s) you wish to return, and the reason for the return.</li>
            <li>Once you receive your RA number, securely pack the item(s) in their original packaging.</li>
            <li>Ship the package to the address provided in your return authorization email.</li>
            <li>You will receive an email notification once your return has been processed.</li>
          </ol>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Return Shipping Costs</h2>
          <p className="mb-4">The customer is responsible for return shipping costs unless the return is due to a defective product or an error on our part. We recommend using a trackable shipping method for your return.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Non-Returnable Items</h2>
          <p className="mb-3">The following items are not eligible for return:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>Items that have been used, damaged, or modified</li>
            <li>Items not in their original packaging</li>
            <li>Custom or personalized orders</li>
            <li>Clearance or final-sale items (clearly marked at time of purchase)</li>
            <li>Gift cards</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Damaged or Defective Items</h2>
          <p className="mb-4">If you receive a damaged or defective item, please contact us within 48 hours of delivery at {companyInfo.email}. We will arrange for a replacement or full refund, including return shipping costs at our expense.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Refund Processing</h2>
          <p className="mb-4">Once we receive and inspect your returned item, we will process your refund within 5-7 business days. Refunds are issued to the original payment method. Please see our <Link href="/policies/refund">Refund Policy</Link> for more details.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Exchanges</h2>
          <p className="mb-4">We do not offer direct exchanges. If you need a different size or variant, please return the original item following the return process above and place a new order for the desired item.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Contact Us</h2>
          <p className="mb-4">For any return-related questions, please contact us:</p>
          <p className="mb-1">{companyInfo.dbaName}</p>
          <p className="mb-1">Email: {companyInfo.email}</p>
          {companyInfo.phone ? <p className="mb-1">Phone: {companyInfo.phone}</p> : null}
          <p>{companyInfo.address}</p>
        </div>
      </div>
    </div>
  );
}
