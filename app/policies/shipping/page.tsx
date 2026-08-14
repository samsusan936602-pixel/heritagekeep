import type { Metadata } from "next";
import { companyInfo, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "Shipping policy for HeritageKeep archival supplies. Processing times, shipping methods, and delivery estimates.",
};

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-8">Shipping Policy</h1>
        <div className="prose prose-sm text-warm-gray max-w-none">
          <p className="text-sm text-warm-gray mb-4">Last updated: August 12, 2026</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Order Processing</h2>
          <p className="mb-4">All orders are processed within 1-2 business days (Monday through Friday, excluding holidays) after payment confirmation. You will receive a shipping confirmation email with tracking information once your order has been dispatched.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Shipping Methods &amp; Delivery Times</h2>
          <p className="mb-3">We offer the following shipping options within the United States:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li><strong>Standard Shipping:</strong> 3-7 business days — $8.95 (FREE on orders over $75)</li>
            <li><strong>Expedited Shipping:</strong> 2-3 business days — $14.95</li>
            <li><strong>Express Shipping:</strong> 1-2 business days — $24.95</li>
          </ul>
          <p className="mb-4">Delivery times are estimates and are not guaranteed. Weather conditions, holidays, and remote locations may affect delivery times.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Shipping Destinations</h2>
          <p className="mb-4">We currently ship to all 50 United States, including Alaska, Hawaii, and U.S. territories. We do not currently offer international shipping. We are working to expand our shipping capabilities and will update this policy when international shipping becomes available.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Order Tracking</h2>
          <p className="mb-4">Once your order has shipped, you will receive an email containing your tracking number. You can track your package using the carrier's website. If you have not received tracking information within 3 business days of placing your order, please contact us at {companyInfo.email}.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Shipping Restrictions</h2>
          <p className="mb-4">Some items may have shipping restrictions due to size or weight. If an item cannot be shipped to your location, we will notify you by email and offer an alternative or a full refund.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Damaged or Lost Shipments</h2>
          <p className="mb-4">If your package arrives damaged or is lost in transit, please contact us within 48 hours of delivery (or the expected delivery date) at {companyInfo.email}. We will work with the carrier to resolve the issue and send a replacement or issue a refund.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Incorrect Address</h2>
          <p className="mb-4">Please ensure your shipping address is correct at checkout. We are not responsible for packages delivered to incorrect addresses provided by the customer. If you need to update your address, please contact us immediately at {companyInfo.email} — we can only make changes before the order has shipped.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Contact Us</h2>
          <p className="mb-4">If you have any questions about our shipping policy, please contact us:</p>
          <p className="mb-1">{companyInfo.dbaName}</p>
          <p className="mb-1">Email: {companyInfo.email}</p>
          {companyInfo.phone ? <p className="mb-1">Phone: {companyInfo.phone}</p> : null}
          <p>{companyInfo.address}</p>
        </div>
      </div>
    </div>
  );
}
