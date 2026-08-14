"use client";

import FadeIn from "@/components/animations/FadeIn";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function BrandStory() {
  return (
    <section className="py-20 bg-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <FadeIn from="left" className="relative">
            <div
              className="aspect-[4/3] rounded-2xl bg-cover bg-center"
              style={{
                backgroundImage:
                  "url(https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?w=800&q=80)",
              }}
            />
            <div className="absolute -bottom-6 -right-6 bg-gold text-paper p-6 rounded-xl shadow-xl hidden md:block">
              <p className="font-display text-3xl font-bold">100+</p>
              <p className="text-sm text-paper/80">Years Combined Expertise</p>
            </div>
          </FadeIn>

          {/* Text */}
          <FadeIn from="right">
            <div className="divider-ornate mb-4" style={{ justifyContent: "flex-start" }}>
              <span className="text-sm uppercase tracking-widest">Our Mission</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-walnut mb-6">
              Every Family Has a Story Worth Preserving
            </h2>
            <p className="text-warm-gray leading-relaxed mb-4">
              At HeritageKeep, we believe that your family's history deserves the same
              level of care and protection that museums provide to their most precious
              artifacts. That's why we source only the highest-quality, acid-free,
              archival-grade materials for every product we offer.
            </p>
            <p className="text-warm-gray leading-relaxed mb-6">
              From photographs and documents to heirlooms and newspapers, our products
              are designed to stand the test of time, ensuring that future generations
              can connect with their heritage.
            </p>
            <p className="font-hand text-2xl text-gold mb-6">
              "Preserving yesterday, for tomorrow."
            </p>
            <Link href="/about" className="btn-primary">
              Learn More About Us <ArrowRight size={18} />
            </Link>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
