"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function ContactContent() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // API placeholder: POST /api/contact
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setForm({ name: "", email: "", subject: "", message: "" });
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut">Get in Touch</h1>
          <p className="text-warm-gray mt-4">We'd love to hear from you. Send us a message and we'll respond within 24 hours.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-6">
            <div className="bg-parchment/50 rounded-xl p-6">
              <Mail size={24} className="text-gold mb-2" />
              <h3 className="font-display text-lg font-semibold text-walnut">Email</h3>
              <p className="text-sm text-warm-gray">{siteConfig.email}</p>
            </div>
            {siteConfig.phone ? (
              <div className="bg-parchment/50 rounded-xl p-6">
                <Phone size={24} className="text-gold mb-2" />
                <h3 className="font-display text-lg font-semibold text-walnut">Phone</h3>
                <p className="text-sm text-warm-gray">{siteConfig.phone}</p>
              </div>
            ) : null}
            <div className="bg-parchment/50 rounded-xl p-6">
              <MapPin size={24} className="text-gold mb-2" />
              <h3 className="font-display text-lg font-semibold text-walnut">Address</h3>
              <p className="text-sm text-warm-gray">{siteConfig.address}</p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-paper border border-parchment rounded-xl p-8 space-y-4">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-sage/20 flex items-center justify-center mx-auto mb-4">
                    <Send size={28} className="text-sage" />
                  </div>
                  <p className="font-display text-xl text-walnut">Message Sent!</p>
                  <p className="text-warm-gray text-sm mt-2">We'll get back to you within 24 hours.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-espresso block mb-1">Your Name</label>
                      <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-espresso block mb-1">Email Address</label>
                      <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-espresso block mb-1">Subject</label>
                    <input type="text" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-espresso block mb-1">Message</label>
                    <textarea required rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-field resize-none" />
                  </div>
                  <button type="submit" className="btn-primary w-full justify-center">Send Message <Send size={18} /></button>
                </>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
