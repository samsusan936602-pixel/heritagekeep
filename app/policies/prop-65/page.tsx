import type { Metadata } from "next";
import { companyInfo, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "California Proposition 65 warning for HeritageKeep products.",
};

export default function Prop65Page() {
  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-8">Proposition 65 Warning</h1>
        <div className="prose prose-sm text-warm-gray max-w-none">
          <p className="text-sm text-warm-gray mb-4">Last updated: August 12, 2026</p>

          <div className="bg-parchment border-l-4 border-gold p-4 mb-6">
            <p className="text-sm text-espresso font-semibold">
              ⚠ WARNING: This product can expose you to chemicals including lead, phthalates, and bisphenol A (BPA), which are known to the State of California to cause cancer, birth defects, or other reproductive harm. For more information, visit www.P65Warnings.ca.gov.
            </p>
          </div>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">What is Proposition 65?</h2>
          <p className="mb-4">Proposition 65 is a California law that requires businesses to provide warnings to California residents about significant exposures to chemicals that cause cancer, birth defects, or other reproductive harm. These chemicals can be found in everyday products, including packaging materials, plastic components, and metal parts.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">{companyInfo.dbaName}'s Commitment</h2>
          <p className="mb-4">While many of our products are made from archival-grade, acid-free materials, some products may contain components (such as metal edge reinforcements, plastic bags, or adhesive materials) that could contain trace amounts of chemicals listed under Proposition 65. We provide this warning to ensure compliance with California law and to keep our customers informed.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Chemicals of Concern</h2>
          <p className="mb-4">Some products may contain or be packaged with materials that include, but are not limited to:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>Lead (found in some metal components)</li>
            <li>Phthalates (found in some plastic packaging)</li>
            <li>Bisphenol A (BPA) (found in some plastic materials)</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Safe Handling</h2>
          <p className="mb-4">Our products are safe for their intended use when used according to instructions. To minimize exposure:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>Wash hands after handling products, especially metal-edged boxes</li>
            <li>Keep products away from children and pets</li>
            <li>Use products in well-ventilated areas</li>
            <li>Do not use products for purposes other than their intended archival storage use</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">For More Information</h2>
          <p className="mb-4">For more information about Proposition 65, visit <a href="https://www.p65warnings.ca.gov" className="text-gold hover:underline">www.P65Warnings.ca.gov</a> or the California Office of Environmental Health Hazard Assessment (OEHHA) at <a href="https://oehha.ca.gov/proposition-65" className="text-gold hover:underline">https://oehha.ca.gov/proposition-65</a>.</p>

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
