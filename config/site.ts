import type { SiteConfig } from "@/lib/types";

export const siteConfig: SiteConfig = {
  name: "HeritageKeep",
  tagline: "Preserve Your Family Story",
  description:
    "Premium archival supplies for preserving family history. Acid-free boxes, photo storage, document sleeves, heirloom storage, and family history journals.",
  url: "https://heritagekeep.com",
  email: "support@heritagekeep.com",
  phone: null,
  address: "Delaware, United States",
  freeShippingThreshold: 75,
  categories: [
    {
      slug: "archival-boxes",
      name: "Archival Boxes",
      shortName: "Boxes",
      description:
        "Acid-free archival storage boxes designed to protect your family documents, photographs, and heirlooms for generations.",
      icon: "Archive",
    },
    {
      slug: "photo-storage",
      name: "Photo Storage",
      shortName: "Photos",
      description:
        "Archival photo albums, negative pages, and storage solutions to preserve your irreplaceable family photographs.",
      icon: "Image",
    },
    {
      slug: "document-sleeves",
      name: "Document Sleeves",
      shortName: "Sleeves",
      description:
        "Premium protective sleeves and page protectors for certificates, documents, and important family records.",
      icon: "FileText",
    },
    {
      slug: "preservation-supplies",
      name: "Preservation Supplies",
      shortName: "Supplies",
      description:
        "Acid-free tissue paper, marking pens, and preservation materials trusted by archivists and family historians.",
      icon: "ShieldCheck",
    },
    {
      slug: "family-history-journals",
      name: "Family History Journals",
      shortName: "Journals",
      description:
        "Beautifully crafted journals and record-keeping tools to document your family's unique story and heritage.",
      icon: "BookOpen",
    },
    {
      slug: "heirloom-storage",
      name: "Heirloom Storage",
      shortName: "Heirlooms",
      description:
        "Specialized storage solutions for preserving cherished family heirlooms, textiles, and treasured keepsakes.",
      icon: "Gem",
    },
  ],
  navLinks: [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "FAQ", href: "/faq" },
  ],
};

export const companyInfo = {
  legalName: "HeritageKeep",
  dbaName: "HeritageKeep",
  address: "Delaware, United States",
  phone: null,
  email: "support@heritagekeep.com",
  state: "Delaware",
  country: "United States",
};
