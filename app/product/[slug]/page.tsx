import { notFound } from "next/navigation";
import { products } from "@/lib/data/products";
import ProductDetail from "./ProductDetail";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export async function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) return { title: `Product Not Found — ${siteConfig.name}` };
  return {
    title: `${product.title} — ${siteConfig.name}`,
    description: product.description.slice(0, 160),
    openGraph: {
      title: `${product.title} — ${siteConfig.name}`,
      description: product.description.slice(0, 160),
      images: product.images.slice(0, 1),
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}
