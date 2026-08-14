"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import FadeIn from "@/components/animations/FadeIn";
import { Mail, CheckCircle } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [requestHref, setRequestHref] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;
    const subject = encodeURIComponent("Preservation updates request");
    const body = encodeURIComponent(`Please send HeritageKeep preservation updates to ${normalizedEmail}.`);
    setRequestHref(`mailto:${siteConfig.email}?subject=${subject}&body=${body}`);
  };

  return (
    <section className="py-20 bg-mahogany text-paper">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <FadeIn>
          <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-6">
            <Mail size={28} className="text-gold" />
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-paper mb-4">
            Join Our Community
          </h2>
          <p className="text-paper/70 mb-8 max-w-xl mx-auto">
            Request preservation tips, collection-care guidance, and occasional offers from our team.
          </p>

          {requestHref ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              role="status"
              className="flex flex-col items-center justify-center gap-3 text-gold"
            >
              <span className="flex items-center gap-2 text-lg">
                <CheckCircle size={24} /> Complete your request in your email app.
              </span>
              <a href={requestHref} className="btn-primary">Open email app</a>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <label htmlFor="updates-email" className="sr-only">Email address for updates</label>
              <input
                id="updates-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setRequestHref("");
                }}
                placeholder="Enter your email"
                required
                className="input-field flex-1"
              />
              <button type="submit" className="btn-primary whitespace-nowrap">
                Prepare request
              </button>
            </form>
          )}

          <p className="text-xs text-paper/40 mt-4">
            Your request is sent only after you review it in your email app.
          </p>
        </FadeIn>
      </div>
    </section>
  );
}
