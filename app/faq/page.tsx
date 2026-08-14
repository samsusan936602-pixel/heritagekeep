"use client";

import { motion } from "framer-motion";
import FAQItem from "./FAQItem";
import { siteConfig } from "@/config/site";

const faqs = [
  { q: "What does 'archival grade' mean?", a: "Archival grade means our products are made from acid-free, lignin-free materials that have passed the Photographic Activity Test (PAT). This ensures they will not chemically degrade or damage your photographs and documents over time." },
  { q: "How long will my items take to ship?", a: "Orders are processed within 1-2 business days. Standard shipping takes 3-7 business days within the United States. You will receive a tracking number once your order ships." },
  { q: "What is your return policy?", a: "We offer a 7-day return window from the date of delivery. Items must be unused and in their original packaging. Please see our Returns Policy page for full details." },
  { q: "Do you offer free shipping?", a: "Yes, we offer free standard shipping on all orders over $75 within the continental United States." },
  { q: "Are your products safe for storing old photographs?", a: "Absolutely. All our photo storage products are PAT certified, acid-free, and lignin-free, making them safe for long-term storage of irreplaceable photographs." },
  { q: "What is your warranty policy?", a: "We offer a 90-day warranty on all non-electronic products against manufacturing defects. If you receive a defective item, please contact us for a replacement or refund." },
  { q: "Do you ship internationally?", a: "Currently, we only ship within the United States. We are working on expanding to international shipping in the near future." },
  { q: "How should I store my family documents?", a: "Store documents in acid-free folders or sleeves, inside archival boxes, in a cool, dry environment away from direct sunlight. Avoid basements and attics where temperature and humidity fluctuate." },
  { q: "What is TrueCore board?", a: "TrueCore board is a high-quality archival board that is acid-free, lignin-free, and buffered with calcium carbonate. It is used in our archival boxes and provides superior long-term protection for stored items." },
  { q: "Can I cancel or modify my order?", a: `Orders can be modified or cancelled within 2 hours of placing them. Please contact us immediately at ${siteConfig.email} if you need to make changes.` },
];

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut">Frequently Asked Questions</h1>
          <p className="text-warm-gray mt-4">Find answers to common questions about our products and policies.</p>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <FAQItem key={i} question={faq.q} answer={faq.a} />
          ))}
        </div>
      </div>
    </div>
  );
}
