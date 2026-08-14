import type { Metadata } from "next";
import Link from "next/link";
import { companyInfo, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "Cookie policy for HeritageKeep. How we use cookies and tracking technologies.",
};

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-8">Cookie Policy</h1>
        <div className="prose prose-sm text-warm-gray max-w-none">
          <p className="text-sm text-warm-gray mb-4">Last updated: August 12, 2026</p>

          <p className="mb-4">{companyInfo.dbaName} uses cookies and similar tracking technologies on our website. This Cookie Policy explains what cookies are, how we use them, and your choices regarding their use.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">What Are Cookies?</h2>
          <p className="mb-4">Cookies are small text files stored on your device when you visit a website. They allow the website to remember your actions and preferences over a period of time, providing a better user experience.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Types of Cookies We Use</h2>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li><strong>Essential Cookies:</strong> Required for the website to function properly. These enable core functionality such as shopping cart, checkout, and security.</li>
            <li><strong>Performance Cookies:</strong> Collect anonymous information about how visitors use our website, helping us improve site performance.</li>
            <li><strong>Functional Cookies:</strong> Remember your preferences, such as language and region, to provide enhanced features.</li>
            <li><strong>Marketing Cookies:</strong> Used to deliver relevant advertisements and track the effectiveness of marketing campaigns.</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">How We Use Cookies</h2>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>To maintain your shopping cart and process orders</li>
            <li>To remember your preferences and settings</li>
            <li>To analyze website traffic and user behavior</li>
            <li>To personalize content and offers</li>
            <li>To detect and prevent fraud</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Third-Party Cookies</h2>
          <p className="mb-4">We may use third-party services that set their own cookies, including payment processors (PayPal, Stripe), analytics providers, and marketing platforms. These third parties have their own <Link href="/policies/privacy">privacy</Link> and cookie policies.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Managing Cookies</h2>
          <p className="mb-4">You can control and manage cookies through your browser settings. Most browsers allow you to:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>Accept all cookies</li>
            <li>Reject all cookies</li>
            <li>Accept only first-party cookies</li>
            <li>Delete existing cookies</li>
            <li>Block third-party cookies</li>
          </ul>
          <p className="mb-4">When you visit our website, we display a cookie banner asking for your consent. By clicking "Got it," you consent to our use of cookies as described in this policy.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Changes to This Policy</h2>
          <p className="mb-4">We may update this Cookie Policy from time to time. Changes will be posted on this page with an updated "Last updated" date.</p>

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
