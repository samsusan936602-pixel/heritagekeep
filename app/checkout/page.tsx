"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronRight, Lock, CreditCard } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import PaymentIcons from "@/components/payment/PaymentIcons";

const steps = ["Contact", "Shipping", "Review"];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, clearCart } = useCartStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    apartment: "",
    city: "",
    state: "",
    zip: "",
    phone: "",
  });

  const subtotal = getSubtotal();
  const shipping = subtotal >= siteConfig.freeShippingThreshold ? 0 : 8.95;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    } else {
      // API placeholder: POST /api/checkout
      clearCart();
      router.push("/checkout/confirmation");
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-walnut mb-2">Your Cart is Empty</h1>
          <p className="text-warm-gray mb-6">Add items to your cart before checking out.</p>
          <Link href="/shop" className="btn-primary">Shop Now</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-1">
          {steps.map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${i <= currentStep ? "bg-walnut text-paper" : "bg-parchment text-warm-gray"}`}>
                {i < currentStep ? <Check size={16} /> : i + 1}
              </div>
              <span className={`text-sm font-medium ${i <= currentStep ? "text-walnut" : "text-warm-gray"}`}>{step}</span>
              {i < steps.length - 1 && <ChevronRight size={16} className="text-warm-gray" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleNext} className="bg-paper border border-parchment rounded-xl p-6">
              <AnimatePresence mode="wait">
                {currentStep === 0 && (
                  <motion.div key="contact" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <h2 className="font-display text-xl font-bold text-walnut mb-4">Contact Information</h2>
                    <div>
                      <label className="text-sm font-medium text-espresso block mb-1">Email Address</label>
                      <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="input-field" placeholder="you@example.com" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-espresso block mb-1">Phone Number</label>
                      <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="input-field" placeholder="(555) 123-4567" />
                    </div>
                  </motion.div>
                )}

                {currentStep === 1 && (
                  <motion.div key="shipping" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <h2 className="font-display text-xl font-bold text-walnut mb-4">Shipping Address</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-espresso block mb-1">First Name</label>
                        <input type="text" required value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} className="input-field" />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-espresso block mb-1">Last Name</label>
                        <input type="text" required value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} className="input-field" />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-espresso block mb-1">Street Address</label>
                      <input type="text" required value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="input-field" placeholder="123 Main St" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-espresso block mb-1">Apartment, suite, etc. (optional)</label>
                      <input type="text" value={formData.apartment} onChange={(e) => setFormData({ ...formData, apartment: e.target.value })} className="input-field" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium text-espresso block mb-1">City</label>
                        <input type="text" required value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="input-field" />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-espresso block mb-1">State</label>
                        <input type="text" required value={formData.state} onChange={(e) => setFormData({ ...formData, state: e.target.value })} className="input-field" placeholder="DE" />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-espresso block mb-1">ZIP Code</label>
                        <input type="text" required value={formData.zip} onChange={(e) => setFormData({ ...formData, zip: e.target.value })} className="input-field" placeholder="19901" />
                      </div>
                    </div>
                  </motion.div>
                )}

                {currentStep === 2 && (
                  <motion.div key="review" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <h2 className="font-display text-xl font-bold text-walnut mb-4">Review Your Order</h2>

                    <div className="bg-parchment/30 rounded-xl p-4">
                      <p className="text-sm font-semibold text-walnut mb-1">Contact</p>
                      <p className="text-sm text-warm-gray">{formData.email || "Not provided"}</p>
                      {formData.phone && <p className="text-sm text-warm-gray">{formData.phone}</p>}
                    </div>

                    <div className="bg-parchment/30 rounded-xl p-4">
                      <p className="text-sm font-semibold text-walnut mb-1">Ship To</p>
                      <p className="text-sm text-warm-gray">
                        {formData.firstName} {formData.lastName}<br />
                        {formData.address} {formData.apartment}<br />
                        {formData.city}, {formData.state} {formData.zip}
                      </p>
                    </div>

                    <div className="bg-parchment/30 rounded-xl p-4">
                      <p className="text-sm font-semibold text-walnut mb-2">Items ({items.length})</p>
                      {items.map((item) => (
                        <div key={item.variantId} className="flex items-center gap-3 py-2">
                          <div className="relative w-12 h-12 rounded bg-parchment overflow-hidden flex-shrink-0">
                            <Image src={item.image} alt={item.title} fill sizes="48px" className="object-cover" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-espresso line-clamp-1">{item.title}</p>
                            <p className="text-xs text-warm-gray">{item.variantTitle} x {item.quantity}</p>
                          </div>
                          <p className="text-sm font-semibold text-walnut">{formatPrice(item.price * item.quantity)}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-warm-gray">
                      <Lock size={16} className="text-sage" />
                      <span>Your payment is secured with SSL encryption</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CreditCard size={20} className="text-warm-gray" />
                      <PaymentIcons />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex justify-between mt-6">
                {currentStep > 0 ? (
                  <button type="button" onClick={() => setCurrentStep(currentStep - 1)} className="btn-secondary">
                    Back
                  </button>
                ) : (
                  <Link href="/cart" className="btn-secondary">Back to Cart</Link>
                )}
                <button type="submit" className="btn-primary">
                  {currentStep < 2 ? "Continue" : "Place Order"}
                </button>
              </div>
            </form>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-parchment/50 rounded-xl p-6 sticky top-24">
              <h2 className="font-display text-xl font-bold text-walnut mb-4">Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-warm-gray">Subtotal</span><span className="font-semibold">{formatPrice(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-warm-gray">Shipping</span><span className="font-semibold">{shipping === 0 ? "FREE" : formatPrice(shipping)}</span></div>
                <div className="flex justify-between"><span className="text-warm-gray">Tax (est.)</span><span className="font-semibold">{formatPrice(tax)}</span></div>
                <div className="border-t border-warm-gray/20 pt-2 mt-2 flex justify-between"><span className="font-bold text-walnut">Total</span><span className="font-bold text-walnut text-lg">{formatPrice(total)}</span></div>
              </div>
              <PaymentIcons />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
