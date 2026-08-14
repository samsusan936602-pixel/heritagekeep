"use client";

import Link from "next/link";
import { CheckCircle, Package, Mail } from "lucide-react";
import { motion } from "framer-motion";
import { siteConfig } from "@/config/site";

export default function ConfirmationPage() {
  const orderNumber = `HK-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center py-20 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg w-full text-center"
      >
        <div className="w-20 h-20 rounded-full bg-sage/20 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-sage" />
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut mb-3">Order Confirmed!</h1>
        <p className="text-warm-gray mb-6">
          Thank you for your purchase. We've sent a confirmation email with your order details.
        </p>

        <div className="bg-parchment/50 rounded-xl p-6 mb-6 text-left space-y-3">
          <div className="flex items-center gap-3">
            <Package size={20} className="text-gold" />
            <div>
              <p className="text-sm font-semibold text-walnut">Order Number</p>
              <p className="text-sm text-warm-gray">{orderNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Mail size={20} className="text-gold" />
            <div>
              <p className="text-sm font-semibold text-walnut">Confirmation Email</p>
              <p className="text-sm text-warm-gray">Sent to your registered email address</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/shop" className="btn-primary">Continue Shopping</Link>
          <Link href="/" className="btn-secondary">Back to Home</Link>
        </div>

        <p className="text-xs text-warm-gray mt-6">
          Need help? Contact us at {siteConfig.email}
        </p>
      </motion.div>
    </div>
  );
}
