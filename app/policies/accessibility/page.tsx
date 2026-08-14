import type { Metadata } from "next";
import { companyInfo, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "Accessibility statement for HeritageKeep. WCAG 2.1 AA compliance.",
};

export default function AccessibilityPage() {
  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-8">Accessibility Statement</h1>
        <div className="prose prose-sm text-warm-gray max-w-none">
          <p className="text-sm text-warm-gray mb-4">Last updated: August 12, 2026</p>

          <p className="mb-4">{companyInfo.dbaName} is committed to ensuring digital accessibility for people with disabilities. We are continually improving the user experience for everyone and applying the relevant accessibility standards.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Conformance Status</h2>
          <p className="mb-4">Our website aims to conform to the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA. These guidelines explain how to make web content more accessible to people with a wide range of disabilities, including visual, auditory, physical, speech, cognitive, language, learning, and neurological disabilities.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Measures We Take</h2>
          <p className="mb-4">We take the following measures to ensure accessibility:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>Include descriptive alt text for all product images</li>
            <li>Ensure sufficient color contrast between text and backgrounds</li>
            <li>Provide keyboard navigation for all interactive elements</li>
            <li>Use semantic HTML to support screen readers</li>
            <li>Ensure forms have proper labels and instructions</li>
            <li>Provide skip-to-content links</li>
            <li>Test with assistive technologies including screen readers</li>
            <li>Regularly audit our website for accessibility issues</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Compatibility</h2>
          <p className="mb-4">Our website is designed to be compatible with the following assistive technologies:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>NVDA (NonVisual Desktop Access) screen reader on Windows</li>
            <li>JAWS screen reader on Windows</li>
            <li>VoiceOver screen reader on macOS and iOS</li>
            <li>TalkBack screen reader on Android</li>
            <li>Major web browsers including Chrome, Firefox, Safari, and Edge</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Known Limitations</h2>
          <p className="mb-4">Despite our efforts, some content may not fully conform to accessibility standards:</p>
          <ul className="list-disc pl-6 space-y-2 mb-4">
            <li>Some third-party content (e.g., product images from manufacturers) may not have complete alt text</li>
            <li>Some older documents may not be fully accessible</li>
            <li>Mobile experience may have minor accessibility gaps on certain devices</li>
          </ul>
          <p className="mb-4">We are actively working to address these limitations and improve accessibility across our website.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Feedback</h2>
          <p className="mb-4">We welcome your feedback on the accessibility of our website. If you encounter any accessibility barriers or have suggestions for improvement, please contact us:</p>
          <ul className="list-none pl-0 space-y-1 mb-4">
            <li>Email: {companyInfo.email}</li>
            {companyInfo.phone ? <li>Phone: {companyInfo.phone}</li> : null}
            <li>Use the subject line "Accessibility Feedback"</li>
          </ul>
          <p className="mb-4">We aim to respond to accessibility feedback within 2 business days.</p>

          <h2 className="font-display text-2xl font-semibold text-walnut mt-8 mb-3">Accommodation Requests</h2>
          <p className="mb-4">If you need an accommodation to access our products or services, please contact us. We are committed to providing reasonable accommodations to ensure all customers can shop with us.</p>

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
