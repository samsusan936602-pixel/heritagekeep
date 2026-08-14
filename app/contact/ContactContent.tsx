"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function ContactContent() {
  const [messageHref, setMessageHref] = useState("");
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(form.subject.trim());
    const body = encodeURIComponent(
      `From: ${form.name.trim()} <${form.email.trim().toLowerCase()}>\n\n${form.message.trim()}`,
    );
    setMessageHref(`mailto:${siteConfig.email}?subject=${subject}&body=${body}`);
  };

  return (
    <div className="min-h-screen bg-paper py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-walnut">Get in Touch</h1>
          <p className="text-warm-gray mt-4">Use the form to prepare an email for our support team.</p>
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
              <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="text-sm font-medium text-espresso block mb-1">Your Name</label>
                      <input id="contact-name" type="text" autoComplete="name" required value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setMessageHref(""); }} className="input-field" />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="text-sm font-medium text-espresso block mb-1">Email Address</label>
                      <input id="contact-email" type="email" autoComplete="email" required value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setMessageHref(""); }} className="input-field" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="text-sm font-medium text-espresso block mb-1">Subject</label>
                    <input id="contact-subject" type="text" required value={form.subject} onChange={(e) => { setForm({ ...form, subject: e.target.value }); setMessageHref(""); }} className="input-field" />
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="text-sm font-medium text-espresso block mb-1">Message</label>
                    <textarea id="contact-message" required rows={6} value={form.message} onChange={(e) => { setForm({ ...form, message: e.target.value }); setMessageHref(""); }} className="input-field resize-none" />
                  </div>
                  <button type="submit" className="btn-primary w-full justify-center">Prepare message <Send size={18} /></button>
                  {messageHref ? (
                    <div role="status" className="rounded-xl bg-sage/10 p-4 text-center text-sm text-espresso">
                      <p>Your message is ready. Review and send it from your email app.</p>
                      <a href={messageHref} className="btn-secondary mt-3 inline-flex">Open email app</a>
                    </div>
                  ) : null}
                </>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
