import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope, Caveat } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/cart/CartDrawer";
import CookieBanner from "@/components/ui/CookieBanner";
import Toast from "@/components/ui/Toast";
import { siteConfig } from "@/config/site";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: `${siteConfig.name} — Preserve Your Family Story`,
  description:
    "Premium archival supplies for preserving family history. Acid-free boxes, photo storage, document sleeves, heirloom storage, and family history journals. Trusted by 10,000+ families.",
  openGraph: {
    title: `${siteConfig.name} — Preserve Your Family Story`,
    description:
      "Premium archival supplies for preserving family history. Acid-free boxes, photo storage, document sleeves, and heirloom storage.",
    type: "website",
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — Preserve Your Family Story`,
    description:
      "Premium archival supplies for preserving family history.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable} ${caveat.variable}`}>
      <body className="min-h-screen flex flex-col">
        <Header />
        <CartDrawer />
        <main className="flex-1">{children}</main>
        <Footer />
        <CookieBanner />
        <Toast />
      </body>
    </html>
  );
}
