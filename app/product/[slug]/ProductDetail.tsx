"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShoppingBag, Check, Truck, RotateCcw, ShieldCheck, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { useCartStore, useToastStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export default function ProductDetail({ product }: { product: Product }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants.find((v) => v.available) || product.variants[0]
  );
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const showToast = useToastStore((s) => s.showToast);

  const handleAdd = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price: selectedVariant.price,
      image: product.images[0],
      variantId: selectedVariant.id,
      variantTitle: selectedVariant.title,
      quantity: 1,
    });
    showToast(`${product.title} added to cart`);
    openCart();
  };

  return (
    <div className="min-h-screen bg-paper pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 text-sm text-warm-gray mb-8 min-w-0">
          <Link href="/" className="hover:text-gold flex-shrink-0">Home</Link>
          <ChevronRight size={14} className="flex-shrink-0" />
          <Link href="/shop" className="hover:text-gold flex-shrink-0">Shop</Link>
          <ChevronRight size={14} className="flex-shrink-0" />
          <Link href={`/shop?category=${product.category}`} className="hover:text-gold capitalize flex-shrink-0">
            {product.category.replace(/-/g, " ")}
          </Link>
          <ChevronRight size={14} className="flex-shrink-0" />
          <span className="text-espresso truncate min-w-0">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Gallery */}
          <div>
            <motion.div
              key={selectedImage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative aspect-square rounded-xl overflow-hidden bg-parchment"
            >
              <Image
                src={product.images[selectedImage]}
                alt={product.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            </motion.div>

            {product.images.length > 1 && (
              <div className="flex gap-3 mt-4 overflow-x-auto">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-colors ${
                      selectedImage === i ? "border-gold" : "border-transparent"
                    }`}
                  >
                    <Image src={img} alt={`${product.title} ${i + 1}`} fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="text-sm text-gold uppercase tracking-wider mb-2">
                {product.category.replace(/-/g, " ")}
              </p>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-4">
                {product.title}
              </h1>
              <p className="text-3xl font-bold text-walnut mb-6">
                {formatPrice(selectedVariant.price)}
              </p>

              {/* Variants */}
              <div className="mb-6">
                <p className="text-sm font-semibold text-espresso mb-3">Select Option:</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      disabled={!variant.available}
                      className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all ${
                        selectedVariant.id === variant.id
                          ? "border-gold bg-gold/10 text-walnut"
                          : variant.available
                          ? "border-parchment text-espresso hover:border-warm-gray"
                          : "border-parchment text-warm-gray/40 cursor-not-allowed line-through"
                      }`}
                    >
                      {variant.title}
                      {!variant.available && " (Sold Out)"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add to cart */}
              <button
                onClick={handleAdd}
                disabled={!selectedVariant.available}
                className="btn-primary w-full justify-center text-lg mb-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {selectedVariant.available ? (
                  <>
                    <ShoppingBag size={20} /> Add to Cart
                  </>
                ) : (
                  "Sold Out"
                )}
              </button>

              {/* Trust badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                <div className="text-center p-3 bg-parchment/50 rounded-xl">
                  <Truck size={20} className="mx-auto text-gold mb-1" />
                  <p className="text-xs text-espresso">Free over $75</p>
                </div>
                <div className="text-center p-3 bg-parchment/50 rounded-xl">
                  <RotateCcw size={20} className="mx-auto text-gold mb-1" />
                  <p className="text-xs text-espresso">7-Day Returns</p>
                </div>
                <div className="text-center p-3 bg-parchment/50 rounded-xl">
                  <ShieldCheck size={20} className="mx-auto text-gold mb-1" />
                  <p className="text-xs text-espresso">90-Day Warranty</p>
                </div>
              </div>

              {/* Description */}
              <div className="border-t border-parchment pt-6">
                <h2 className="font-display text-xl font-semibold text-walnut mb-3">
                  Product Details
                </h2>
                <p className="text-warm-gray leading-relaxed">{product.description}</p>

                {product.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {product.tags.map((tag) => (
                      <span key={tag} className="text-xs bg-parchment text-warm-gray px-3 py-1 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
