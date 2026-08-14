"use client";

import FadeIn from "@/components/animations/FadeIn";
import { BadgeCheck, Truck, RotateCcw, Lock } from "lucide-react";

const proofs = [
  { icon: BadgeCheck, title: "Archival Certified", desc: "All products meet or exceed museum preservation standards." },
  { icon: Truck, title: "Fast & Free Shipping", desc: "Free shipping on orders over $75. Ships within 1-2 business days." },
  { icon: RotateCcw, title: "7-Day Returns", desc: "Not satisfied? Return within 7 days for a full refund." },
  { icon: Lock, title: "Secure Checkout", desc: "SSL-encrypted payment processing for your peace of mind." },
];

export default function BrandProof() {
  return (
    <section className="py-20 bg-walnut text-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn className="text-center mb-12">
          <div className="divider-ornate mb-4">
            <span className="text-sm uppercase tracking-widest text-paper/60">Our Promise</span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-paper">
            Why Families Trust Us
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {proofs.map((proof, i) => (
            <FadeIn key={proof.title} delay={i * 0.1} className="text-center">
              <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-4">
                <proof.icon size={28} className="text-gold" />
              </div>
              <h3 className="font-display text-xl font-semibold text-paper mb-2">{proof.title}</h3>
              <p className="text-sm text-paper/70 leading-relaxed">{proof.desc}</p>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
