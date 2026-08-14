import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import CartContent from "./CartContent";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "Review items in your shopping cart.",
};

export default function CartPage() {
  return <CartContent />;
}
