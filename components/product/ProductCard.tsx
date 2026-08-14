"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { useCartStore, useToastStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export default function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const showToast = useToastStore((s) => s.showToast);

  const availableVariant = product.variants.find((v) => v.available) || product.variants[0];

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!availableVariant) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price: availableVariant.price,
      image: product.images[0],
      variantId: availableVariant.id,
      variantTitle: availableVariant.title,
      quantity: 1,
    });
    showToast(`${product.title} added to cart`);
    openCart();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4 }}
    >
      <Link href={`/product/${product.slug}`} className="group block">
        <div className="relative overflow-hidden rounded-xl bg-parchment card-hover">
          {/* Image */}
          <div className="aspect-square relative">
            <Image
              src={product.images[0]}
              alt={product.title}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {product.images.length > 1 && (
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Image
                  src={product.images[1]}
                  alt={product.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
            )}
          </div>

          {/* Add to cart button overlay */}
          <button
            onClick={handleAdd}
            className="absolute bottom-3 right-3 bg-walnut text-paper p-2.5 rounded-full opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:bg-gold"
            aria-label="Add to cart"
          >
            <ShoppingBag size={18} />
          </button>

          </div>

        {/* Info */}
        <div className="mt-3">
          <h3 className="font-display text-base font-medium text-walnut line-clamp-1 group-hover:text-gold transition-colors">
            {product.title}
          </h3>
          <p className="text-xs text-warm-gray mt-1 line-clamp-2">
            {product.description}
          </p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-sm font-semibold text-walnut">{formatPrice(product.price)}</span>
            <span className="text-xs text-warm-gray capitalize">{product.category.replace(/-/g, " ")}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
