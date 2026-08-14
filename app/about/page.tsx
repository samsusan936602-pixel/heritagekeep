"use client";

import { motion } from "framer-motion";
import { Archive, Heart, ShieldCheck, Award } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-paper">
      {/* Hero */}
      <section className="bg-mahogany text-paper py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 text-paper">Our Story</h1>
            <p className="text-paper/70 text-lg">Preserving family heritage, one archive at a time.</p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="font-display text-4xl font-bold text-walnut mb-6">Our Mission</h2>
          <p className="text-warm-gray leading-relaxed mb-4">
            HeritageKeep was founded with a simple belief: every family's story deserves to be preserved.
            For too long, museum-quality archival supplies were only available to institutions and professionals.
            We're changing that by making the same grade of preservation materials accessible to every family.
          </p>
          <p className="text-warm-gray leading-relaxed mb-4">
            Our products are sourced from the world's leading archival manufacturers, ensuring that your
            photographs, documents, and heirlooms are protected by materials that meet the highest
            preservation standards. Every product we carry is acid-free, lignin-free, and PAT certified.
          </p>
          <p className="text-warm-gray leading-relaxed">
            Whether you're a genealogy enthusiast, a family historian, or someone who simply wants to
            protect precious memories, HeritageKeep is here to help you preserve what matters most.
          </p>
        </motion.div>
      </section>

      {/* Values */}
      <section className="bg-parchment py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-4xl font-bold text-walnut text-center mb-12">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Archive, title: "Quality First", desc: "Every product meets or exceeds museum preservation standards." },
              { icon: Heart, title: "Family-Centric", desc: "We understand the emotional value of what you're preserving." },
              { icon: ShieldCheck, title: "Archival Safe", desc: "All materials are acid-free, lignin-free, and PAT certified." },
              { icon: Award, title: "Expert Approved", desc: "Trusted by archivists, genealogists, and family historians." },
            ].map((v, i) => (
              <motion.div key={v.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-paper rounded-xl p-6 text-center border border-parchment">
                <div className="w-14 h-14 rounded-full bg-walnut/5 flex items-center justify-center mx-auto mb-4">
                  <v.icon size={26} className="text-gold" />
                </div>
                <h3 className="font-display text-xl font-semibold text-walnut mb-2">{v.title}</h3>
                <p className="text-sm text-warm-gray">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
