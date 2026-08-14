import type { Metadata } from "next";
import Link from "next/link";
import { companyInfo, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "Warranty policy for HeritageKeep archival supplies.",
};

export default function WarrantyPolicyPage() {
  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-8">Warranty Policy</h1>
        <div className="prose prose-sm text-warm-gray max-w-none">
          <p className="text-sm text-warm-gray mb-4">Last updated: August 12, 2026</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Warranty Coverage</h2>
          <p className="mb-4">{companyInfo.dbaName} warrants that our products are free from manufacturing defects in materials and workmanship under normal use. Our warranty coverage is as follows:</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Non-Electronic Products — 90-Day Warranty</h2>
          <p className="mb-4">All non-electronic products, including archival boxes, photo storage, document sleeves, preservation supplies, journals, and heirloom storage solutions, are covered by a <strong>90-day warranty</strong> from the date of purchase.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Electronic Products — 1-Year Warranty</h2>
          <p className="mb-4">Electronic products (if any) are covered by a <strong>1-year warranty</strong> from the date of purchase. This covers manufacturing defects in electronic components and circuitry.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">What Is Covered</h2>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>Manufacturing defects in materials</li>
            <li>Defects in workmanship</li>
            <li>Structural failures under normal use</li>
            <li>Issues with closures, hinges, or binding mechanisms</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">What Is Not Covered</h2>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>Damage caused by misuse, abuse, or improper care</li>
            <li>Normal wear and tear</li>
            <li>Damage from exposure to extreme conditions (heat, moisture, sunlight)</li>
            <li>Modifications or alterations made by the customer</li>
            <li>Damage during shipping (covered by our <Link href="/policies/shipping">Shipping Policy</Link>)</li>
            <li>Cosmetic damage that does not affect functionality</li>
            <li>Products purchased from unauthorized sellers</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">How to File a Warranty Claim</h2>
          <ol className="list-decimal pl-6 space-y-2 mb-4">
            <li>Contact us at {companyInfo.email} with the subject line "Warranty Claim."</li>
            <li>Provide your order number, product name, and a description of the defect.</li>
            <li>Include photos clearly showing the defect.</li>
            <li>We will review your claim within 3-5 business days and respond with next steps.</li>
          </ol>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Warranty Remedies</h2>
          <p className="mb-4">If a valid warranty claim is approved, we will, at our discretion:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>Replace the defective product with the same or a comparable product</li>
            <li>Issue a full refund of the purchase price</li>
            <li>Provide store credit for the purchase amount</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Contact Us</h2>
          <p className="mb-1">{companyInfo.dbaName}</p>
          <p className="mb-1">Email: {companyInfo.email}</p>
          {companyInfo.phone ? <p className="mb-1">Phone: {companyInfo.phone}</p> : null}
          <p>{companyInfo.address}</p>
        </div>
      </div>
    </div>
  );
}
