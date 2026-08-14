"use client";

import FadeIn from "@/components/animations/FadeIn";
import { ShieldCheck, Award, Leaf, HeartHandshake } from "lucide-react";

const badges = [
  { icon: ShieldCheck, label: "Acid-Free Materials", sub: "Archival Grade" },
  { icon: Award, label: "Museum Quality", sub: "PAT Certified" },
  { icon: Leaf, label: "Lignin-Free", sub: "Eco-Friendly" },
  { icon: HeartHandshake, label: "Trusted by 10,000+", sub: "Families" },
];

export default function TrustBar() {
  return (
    <section className="bg-parchment py-12 border-b border-warm-gray/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {badges.map((badge, i) => (
            <FadeIn
              key={badge.label}
              delay={i * 0.1}
              className="flex items-center gap-3 justify-center md:justify-start"
            >
              <div className="w-12 h-12 rounded-full bg-walnut/5 flex items-center justify-center flex-shrink-0">
                <badge.icon size={22} className="text-gold" />
              </div>
              <div>
                <p className="text-sm font-semibold text-walnut">{badge.label}</p>
                <p className="text-xs text-warm-gray">{badge.sub}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
