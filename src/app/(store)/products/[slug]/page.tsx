import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Gallery } from "@/components/store/gallery";
import { ProductGrid, PurchaseControls } from "@/components/store/product-card";
import { getProduct, getRelatedProducts, getSettings, listProductSlugs } from "@/lib/catalog";

export async function generateStaticParams() {
  const products = await listProductSlugs();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProduct(slug), getSettings()]);
  if (!product) return { title: "Product" };
  const title = product.metaTitle || product.name;
  const description = product.metaDescription || product.shortDescription || product.description.slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description,
      images: product.images[0] ? [{ url: product.images[0].url }] : undefined,
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description, images: product.images[0] ? [product.images[0].url] : undefined },
    other: { "product:brand": settings.storeName },
  };
}

async function ProductScreen({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const [related, settings] = await Promise.all([getRelatedProducts(product.category.slug, product.id), getSettings()]);
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription || product.description,
    image: product.images.map((image) => image.url),
    sku: product.sku,
    brand: { "@type": "Brand", name: settings.storeName },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.sellingPrice,
      availability: product.stockQuantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site}/products/${product.slug}`,
    },
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site },
      { "@type": "ListItem", position: 2, name: product.category.name, item: `${site}/categories/${product.category.slug}` },
      { "@type": "ListItem", position: 3, name: product.name, item: `${site}/products/${product.slug}` },
    ],
  };

  return (
    <div className="mx-auto max-w-[1520px] px-4 py-8 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <nav aria-label="Breadcrumb" className="mb-6 text-xs uppercase tracking-[0.16em] text-muted-foreground">
        <ol className="flex flex-wrap gap-2">
          <li><Link href="/">Home</Link></li>
          <li>/</li>
          <li><Link href={`/categories/${product.category.slug}`}>{product.category.name}</Link></li>
          <li>/</li>
          <li className="text-foreground">{product.name}</li>
        </ol>
      </nav>
      <div className="grid gap-10 lg:grid-cols-2">
        <Gallery images={product.images} name={product.name} />
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{product.category.name}</p>
          <h1 className="mt-3 font-serif text-5xl">{product.name}</h1>
          {product.shortDescription ? <p className="mt-4 max-w-lg leading-7 text-muted-foreground">{product.shortDescription}</p> : null}
          <div className="mt-8"><PurchaseControls product={product} /></div>
          <div className="mt-10 space-y-6 border-t border-border pt-6 text-sm leading-7">
            <div>
              <h2 className="text-[11px] uppercase tracking-[0.16em]">Description</h2>
              <p className="mt-3 whitespace-pre-line">{product.description}</p>
            </div>
            {product.details ? (
              <div>
                <h2 className="text-[11px] uppercase tracking-[0.16em]">Details</h2>
                <p className="mt-3 whitespace-pre-line text-muted-foreground">{product.details}</p>
              </div>
            ) : null}
            <div>
              <h2 className="text-[11px] uppercase tracking-[0.16em]">Shipping</h2>
              <p className="mt-3 text-muted-foreground">{product.shippingInfo || "Cash on delivery. Orders typically arrive in 4–7 working days."}</p>
            </div>
          </div>
        </div>
      </div>
      <section className="mt-20">
        <h2 className="mb-8 font-serif text-4xl">Related pieces</h2>
        <ProductGrid products={related} />
      </section>
    </div>
  );
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="px-8 py-20 text-sm text-muted-foreground">Loading product…</div>}>
      <ProductScreen params={params} />
    </Suspense>
  );
}
