"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { fadeUp, fadeUpLarge, fadeIn, fadeInLeft, fadeInRight, viewportOnce } from "@/lib/motion";

const variantsMap = {
  up: fadeUp,
  large: fadeUpLarge,
  none: fadeIn,
  left: fadeInLeft,
  right: fadeInRight,
};

export default function FadeIn({
  children,
  delay = 0,
  className = "",
  from = "up",
  large = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  from?: "up" | "none" | "left" | "right";
  large?: boolean;
}) {
  const v = large ? fadeUpLarge : variantsMap[from];
  return (
    <motion.div
      variants={v}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
