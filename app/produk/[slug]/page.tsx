import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductPageTemplate from "@/components/ProductPageTemplate";
import { PRODUCT_LIST, PRODUCTS, type ProductSlug } from "@/lib/mowel-data";

export function generateStaticParams() {
  return PRODUCT_LIST.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = PRODUCTS[slug as ProductSlug];
  if (!product) {
    return { title: "Produk tidak ditemukan" };
  }
  return {
    title: product.name,
    description: product.subtitle,
  };
}

async function ProductContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = PRODUCTS[slug as ProductSlug];
  if (!product) {
    notFound();
  }
  return <ProductPageTemplate product={product} />;
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B0D09]" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
