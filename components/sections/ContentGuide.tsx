"use client";

import FadeIn from "@/components/animations/FadeIn";
import { BookOpen, Camera, FileText, Lightbulb } from "lucide-react";

const guides = [
  {
    icon: Camera,
    title: "Preserving Old Photographs",
    desc: "Learn the best practices for storing, handling, and digitizing irreplaceable family photos.",
  },
  {
    icon: FileText,
    title: "Document Care Guide",
    desc: "Discover how acid-free materials extend the life of birth certificates, deeds, and letters.",
  },
  {
    icon: BookOpen,
    title: "Building a Family Archive",
    desc: "Step-by-step guide to organizing and preserving your family's historical documents.",
  },
  {
    icon: Lightbulb,
    title: "Expert Tips & Tricks",
    desc: "Professional archivist techniques you can use at home to protect your heritage.",
  },
];

export default function ContentGuide() {
  return (
    <section className="py-20 bg-parchment paper-texture">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn className="text-center mb-12">
          <div className="divider-ornate mb-4">
            <span className="text-sm uppercase tracking-widest">Knowledge Center</span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-walnut">
            Guides & Resources
          </h2>
          <p className="text-warm-gray mt-4 max-w-2xl mx-auto">
            Expert advice to help you preserve what matters most.
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {guides.map((guide, i) => (
            <FadeIn key={guide.title} delay={i * 0.1} className="h-full">
              <div className="bg-paper rounded-xl p-6 border border-parchment card-hover h-full">
                <div className="w-14 h-14 rounded-full bg-walnut/5 flex items-center justify-center mb-4">
                  <guide.icon size={26} className="text-gold" />
                </div>
                <h3 className="font-display text-xl font-semibold text-walnut mb-2">{guide.title}</h3>
                <p className="text-sm text-warm-gray leading-relaxed">{guide.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
