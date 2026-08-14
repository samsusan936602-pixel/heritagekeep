"use client";

import FadeIn from "@/components/animations/FadeIn";
import Link from "next/link";
import { Archive, Image, FileText, ShieldCheck, BookOpen, Gem } from "lucide-react";
import * as Icons from "lucide-react";
import { siteConfig } from "@/config/site";

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Archive,
  Image,
  FileText,
  ShieldCheck,
  BookOpen,
  Gem,
};

export default function CategoryTiles() {
  return (
    <section className="py-20 paper-texture">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn className="text-center mb-12">
          <div className="divider-ornate mb-4">
            <span className="text-sm uppercase tracking-widest">Browse by Category</span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-walnut">
            Find What You Need to Preserve
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {siteConfig.categories.map((cat, i) => {
            const Icon = iconMap[cat.icon] || Archive;
            return (
              <FadeIn key={cat.slug} delay={i * 0.1} className="h-full">
                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="group block bg-paper rounded-xl p-8 border border-parchment card-hover h-full"
                >
                  <div className="w-16 h-16 rounded-full bg-walnut/5 flex items-center justify-center mb-4 group-hover:bg-gold/10 transition-colors">
                    <Icon size={28} className="text-walnut group-hover:text-gold transition-colors" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-walnut mb-2 group-hover:text-gold transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-sm text-warm-gray leading-relaxed">{cat.description}</p>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-gold mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    Explore <Icons.ArrowRight size={16} />
                  </span>
                </Link>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
