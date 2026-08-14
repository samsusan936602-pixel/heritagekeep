import { Suspense } from "react";
import ShopContent from "./ShopContent";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "Browse our full collection of archival storage boxes, photo storage, document sleeves, preservation supplies, family history journals, and heirloom storage solutions.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="h-96 flex items-center justify-center"><div className="skeleton w-full h-full" /></div>}>
      <ShopContent />
    </Suspense>
  );
}
