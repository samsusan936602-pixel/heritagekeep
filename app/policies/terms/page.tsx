import type { Metadata } from "next";
import Link from "next/link";
import { companyInfo, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "Terms of Service for HeritageKeep. Including arbitration and class action waiver.",
};

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-8">Terms of Service</h1>
        <div className="prose prose-sm text-warm-gray max-w-none">
          <p className="text-sm text-warm-gray mb-4">Last updated: August 12, 2026</p>

          <p className="mb-4">Welcome to {companyInfo.dbaName}. By accessing or using our website, you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, please do not use our website.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">1. Use of Our Website</h2>
          <p className="mb-4">You may use our website for lawful purposes only. You agree not to use the site to: (a) violate any laws or regulations; (b) infringe on the rights of others; (c) transmit viruses, malware, or harmful code; (d) attempt to gain unauthorized access to our systems; (e) interfere with the proper functioning of the site; or (f) engage in fraudulent or deceptive practices.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">2. Products and Pricing</h2>
          <p className="mb-4">We strive to display accurate product information and pricing. However, errors may occur. We reserve the right to correct errors and update product information at any time without prior notice. If you place an order at an incorrect price, we may cancel the order and offer a full refund or the option to purchase at the correct price.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">3. Orders and Payment</h2>
          <p className="mb-4">When you place an order, you authorize us to charge your designated payment method for the total amount, including shipping and applicable taxes. We reserve the right to refuse or cancel any order at our discretion. All payments are processed through secure, encrypted payment gateways.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">4. Shipping and Returns</h2>
          <p className="mb-4">Please refer to our <Link href="/policies/shipping">Shipping Policy</Link> and <Link href="/policies/returns">Returns Policy</Link> for detailed information about shipping methods, delivery times, and our 7-day return window.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">5. Intellectual Property</h2>
          <p className="mb-4">All content on this website, including text, graphics, logos, images, and software, is the property of {companyInfo.dbaName} or its licensors and is protected by U.S. and international copyright laws. You may not reproduce, distribute, or create derivative works without our express written permission.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">6. Limitation of Liability</h2>
          <p className="mb-4">To the maximum extent permitted by law, {companyInfo.dbaName} and its officers, directors, employees, and agents shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, data, or goodwill, arising out of or related to your use of our website or products. Our total liability for any claim shall not exceed the amount you paid for the product(s) giving rise to the claim.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">7. Indemnification</h2>
          <p className="mb-4">You agree to indemnify and hold harmless {companyInfo.dbaName} and its affiliates from any claims, damages, losses, or expenses (including reasonable attorney's fees) arising out of your use of the website, your violation of these Terms, or your infringement of any third-party rights.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">8. Arbitration Agreement and Class Action Waiver</h2>
          <p className="mb-4"><strong>Binding Arbitration:</strong> Any dispute or claim arising out of or relating to these Terms or your use of our website or products shall be resolved by binding arbitration administered by JAMS (Judicial Arbitration and Mediation Services) in accordance with its then-current rules. The arbitration shall be conducted in {companyInfo.state}. The arbitrator's award shall be final and binding, and judgment may be entered in any court of competent jurisdiction.</p>
          <p className="mb-4"><strong>Class Action Waiver:</strong> You and {companyInfo.dbaName} agree that each party may bring claims against the other only in an individual capacity and not as a plaintiff or class member in any purported class, consolidated, or representative proceeding. The arbitrator may not consolidate more than one person's claims and may not otherwise preside over any form of a representative or class proceeding.</p>
          <p className="mb-4"><strong>Opt-Out:</strong> You may opt out of this arbitration agreement by sending written notice to {companyInfo.email} within 30 days of your first use of the website. The notice must include your name, address, and a statement that you wish to opt out of arbitration.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">9. Governing Law</h2>
          <p className="mb-4">These Terms shall be governed by and construed in accordance with the laws of the State of {companyInfo.state}, without regard to its conflict of law principles. Any dispute not subject to arbitration shall be resolved in the state or federal courts located in {companyInfo.state}.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">10. Third-Party Links</h2>
          <p className="mb-4">Our website may contain links to third-party websites. We are not responsible for the content, privacy policies, or practices of these websites. You access third-party websites at your own risk.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">11. Termination</h2>
          <p className="mb-4">We may terminate or suspend your access to our website at any time, without prior notice, for any reason, including violation of these Terms.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">12. Changes to Terms</h2>
          <p className="mb-4">We may update these Terms from time to time. Changes will be posted on this page with an updated "Last updated" date. Your continued use of the website after changes are posted constitutes acceptance of the revised Terms.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">13. Contact Us</h2>
          <p className="mb-1">{companyInfo.dbaName}</p>
          <p className="mb-1">Email: {companyInfo.email}</p>
          {companyInfo.phone ? <p className="mb-1">Phone: {companyInfo.phone}</p> : null}
          <p>{companyInfo.address}</p>
        </div>
      </div>
    </div>
  );
}
