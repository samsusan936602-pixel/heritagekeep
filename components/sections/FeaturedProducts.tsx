"use client";

import ProductCard from "@/components/product/ProductCard";
import { products } from "@/lib/data/products";
import FadeIn from "@/components/animations/FadeIn";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function FeaturedProducts() {
  const featured = products
    .filter((p) => p.images.length >= 2)
    .sort((a, b) => a.price - b.price)
    .slice(0, 8);

  return (
    <section className="py-20 bg-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn className="text-center mb-12">
          <div className="divider-ornate mb-4">
            <span className="text-sm uppercase tracking-widest">Handpicked for You</span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-walnut">
            Featured Products
          </h2>
        </FadeIn>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="text-center mt-10">
          <Link href="/shop" className="btn-primary">
            View All Products <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
