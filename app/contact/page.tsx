import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import ContactContent from "./ContactContent";

export const metadata: Metadata = {
  title: `${siteConfig.name}`,
  description: "Get in touch with HeritageKeep. We're here to help with your archival preservation needs.",
};

export default function ContactPage() {
  return <ContactContent />;
}
