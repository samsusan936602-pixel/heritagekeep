"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { siteConfig } from "@/config/site";

export default function CartContent() {
  const { items, updateQuantity, removeItem, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();
  const shipping = subtotal >= siteConfig.freeShippingThreshold || subtotal === 0 ? 0 : 8.95;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <ShoppingBag size={64} className="mx-auto text-warm-gray mb-4" />
          <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-2">Your Cart is Empty</h1>
          <p className="text-warm-gray mb-6">Discover our collection of archival preservation products.</p>
          <Link href="/shop" className="btn-primary">Start Shopping <ArrowRight size={18} /></Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut">Shopping Cart</h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, i) => (
              <motion.div
                key={item.variantId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex gap-4 bg-parchment/30 rounded-xl p-4"
              >
                <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-parchment">
                  <Image src={item.image} alt={item.title} fill sizes="96px" className="object-cover" />
                </div>
                <div className="flex-1">
                  <Link href={`/product/${item.slug}`} className="font-display text-lg font-medium text-walnut hover:text-gold transition-colors">
                    {item.title}
                  </Link>
                  <p className="text-sm text-warm-gray">{item.variantTitle}</p>
                  <p className="text-lg font-semibold text-walnut mt-1">{formatPrice(item.price)}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQuantity(item.variantId, item.quantity - 1)} className="p-1.5 rounded bg-paper hover:bg-parchment" aria-label="Decrease">
                        <Minus size={16} />
                      </button>
                      <span className="font-medium w-8 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.variantId, item.quantity + 1)} className="p-1.5 rounded bg-paper hover:bg-parchment" aria-label="Increase">
                        <Plus size={16} />
                      </button>
                    </div>
                    <button onClick={() => removeItem(item.variantId)} className="ml-auto text-brick hover:text-brick/80 text-sm flex items-center gap-1">
                      <Trash2 size={16} /> Remove
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-parchment/50 rounded-xl p-6 sticky top-24"
            >
              <h2 className="font-display text-xl font-bold text-walnut mb-4">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-warm-gray">Subtotal</span>
                  <span className="font-semibold">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-warm-gray">Shipping</span>
                  <span className="font-semibold">{shipping === 0 ? "FREE" : formatPrice(shipping)}</span>
                </div>
                {subtotal < siteConfig.freeShippingThreshold && (
                  <p className="text-xs text-gold">Add {formatPrice(siteConfig.freeShippingThreshold - subtotal)} more for free shipping!</p>
                )}
                <div className="border-t border-warm-gray/20 pt-2 mt-2 flex justify-between">
                  <span className="font-bold text-walnut">Total</span>
                  <span className="font-bold text-walnut text-lg">{formatPrice(total)}</span>
                </div>
              </div>
              <Link href="/checkout" className="btn-primary w-full justify-center mt-6">
                Proceed to Checkout <ArrowRight size={18} />
              </Link>
              <Link href="/shop" className="btn-secondary w-full justify-center mt-3">
                Continue Shopping
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
