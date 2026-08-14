import type { Metadata } from "next";
import Link from "next/link";
import { companyInfo, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "Privacy policy for HeritageKeep. CCPA compliant privacy practices.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-8">Privacy Policy</h1>
        <div className="prose prose-sm text-warm-gray max-w-none">
          <p className="text-sm text-warm-gray mb-4">Last updated: August 12, 2026</p>

          <p className="mb-4">{companyInfo.dbaName} ("we," "us," or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and make purchases. Please read this policy carefully.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Information We Collect</h2>
          <p className="mb-3"><strong>Personal Information:</strong> When you create an account, place an order, or contact us, we may collect your name, email address, phone number, shipping address, billing address, and payment information.</p>
          <p className="mb-3"><strong>Non-Personal Information:</strong> We automatically collect certain non-personal information such as your IP address, browser type, device information, pages visited, and referring URLs through cookies and similar technologies.</p>
          <p className="mb-4"><strong>Order Information:</strong> When you place an order, we collect your order details, including products purchased, order amount, shipping method, and transaction details.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">How We Use Your Information</h2>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>To process and fulfill your orders, including shipping and returns</li>
            <li>To communicate with you about your orders, account, and customer service requests</li>
            <li>To send marketing emails and promotional offers (you may opt out at any time)</li>
            <li>To improve our website, products, and services</li>
            <li>To detect, prevent, and address fraud or security issues</li>
            <li>To comply with legal obligations</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">How We Share Your Information</h2>
          <p className="mb-4">We do not sell your personal information. We may share your information with:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li><strong>Service Providers:</strong> Third-party companies that help us operate our business (e.g., payment processors, shipping carriers, email service providers)</li>
            <li><strong>Legal Authorities:</strong> When required by law, court order, or to protect our rights and safety</li>
            <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
          </ul>

          <h2 id="ccpa" className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">California Consumer Privacy Act (CCPA)</h2>
          <p className="mb-4">California residents have the following rights under the CCPA:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li><strong>Right to Know:</strong> You may request disclosure of the personal information we collect, use, or disclose about you.</li>
            <li><strong>Right to Delete:</strong> You may request deletion of your personal information, subject to certain exceptions.</li>
            <li><strong>Right to Opt-Out:</strong> You may opt out of the "sale" or "sharing" of your personal information. We do not sell your personal information, but you may exercise this right by contacting us.</li>
            <li><strong>Right to Non-Discrimination:</strong> We will not discriminate against you for exercising your CCPA rights.</li>
            <li><strong>Do Not Sell My Info:</strong> To exercise your right to opt-out, please contact us at {companyInfo.email} with the subject line "Do Not Sell My Info."</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Cookies and Tracking Technologies</h2>
          <p className="mb-4">We use cookies and similar technologies to enhance your browsing experience, analyze website traffic, and personalize content. You can control cookies through your browser settings. Please see our <Link href="/policies/cookies">Cookie Policy</Link> for more information.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Data Security</h2>
          <p className="mb-4">We implement reasonable technical and organizational measures to protect your personal information, including SSL encryption for data transmission, secure payment processing, and restricted access to personal data. However, no method of transmission over the internet is 100% secure.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Children's Privacy</h2>
          <p className="mb-4">Our website is not directed to children under 13, and we do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal information, please contact us immediately.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Your Rights</h2>
          <p className="mb-4">Depending on your location, you may have the right to access, correct, delete, or restrict the use of your personal information. To exercise any of these rights, please contact us at {companyInfo.email}.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Changes to This Policy</h2>
          <p className="mb-4">We may update this Privacy Policy from time to time. We will notify you of significant changes by posting the updated policy on this page and updating the "Last updated" date.</p>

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
