"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { siteConfig } from "@/config/site";

export default function CartDrawer() {
  const { isCartOpen, closeCart, items, updateQuantity, removeItem, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();
  const remaining = siteConfig.freeShippingThreshold - subtotal;
  const freeShippingProgress = Math.min((subtotal / siteConfig.freeShippingThreshold) * 100, 100);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-mahogany/60 z-[60]"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-paper z-[70] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-parchment">
              <h2 className="font-display text-xl font-bold text-walnut flex items-center gap-2">
                <ShoppingBag size={20} /> Your Cart
              </h2>
              <button onClick={closeCart} className="p-2 hover:text-gold transition-colors" aria-label="Close cart">
                <X size={22} />
              </button>
            </div>

            {/* Free shipping bar */}
            {items.length > 0 && (
              <div className="px-5 py-3 bg-parchment/50">
                {remaining > 0 ? (
                  <p className="text-xs text-espresso mb-2">
                    Add <span className="font-semibold text-gold">{formatPrice(remaining)}</span> more for FREE shipping!
                  </p>
                ) : (
                  <p className="text-xs text-sage font-semibold mb-2">You've unlocked FREE shipping!</p>
                )}
                <div className="h-1.5 bg-parchment rounded-full overflow-hidden">
                  <div className="h-full bg-gold rounded-full transition-all duration-500" style={{ width: `${freeShippingProgress}%` }} />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="text-center py-20">
                  <ShoppingBag size={48} className="mx-auto text-warm-gray mb-4" />
                  <p className="text-warm-gray">Your cart is empty</p>
                  <Link href="/shop" onClick={closeCart} className="btn-primary mt-4">
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div key={item.variantId} className="flex gap-3 bg-parchment/30 rounded-lg p-3">
                      <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-parchment">
                        <Image src={item.image} alt={item.title} fill sizes="80px" className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-walnut line-clamp-1">{item.title}</h4>
                        <p className="text-xs text-warm-gray">{item.variantTitle}</p>
                        <p className="text-sm font-semibold text-walnut mt-1">{formatPrice(item.price)}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button onClick={() => updateQuantity(item.variantId, item.quantity - 1)} className="p-1 rounded hover:bg-parchment" aria-label="Decrease">
                            <Minus size={14} />
                          </button>
                          <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.variantId, item.quantity + 1)} className="p-1 rounded hover:bg-parchment" aria-label="Increase">
                            <Plus size={14} />
                          </button>
                          <button onClick={() => removeItem(item.variantId)} className="ml-auto p-1 text-brick hover:text-brick/80" aria-label="Remove">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-parchment p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-warm-gray">Subtotal</span>
                  <span className="text-lg font-bold text-walnut">{formatPrice(subtotal)}</span>
                </div>
                <Link href="/checkout" onClick={closeCart} className="btn-primary w-full justify-center">
                  Checkout
                </Link>
                <Link href="/cart" onClick={closeCart} className="btn-secondary w-full justify-center">
                  View Cart
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
