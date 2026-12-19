import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductGrid } from "@/components/store/product-card";
import { getCategory, listCategorySlugs, queryProducts } from "@/lib/catalog";
import { staticSlugParams } from "@/lib/commerce";
import { siteUrl } from "@/lib/site";

export async function generateStaticParams() {
  return staticSlugParams(await listCategorySlugs());
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return { title: "Collection" };
  const description = category.description || `Shop ${category.name}.`;
  return {
    title: category.name,
    description,
    alternates: { canonical: `/categories/${category.slug}` },
    openGraph: { title: category.name, description, images: category.imageUrl ? [{ url: category.imageUrl }] : undefined },
  };
}

async function CategoryScreen({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : "1") || 1);
  const sort = sp.sort === "price-asc" || sp.sort === "price-desc" ? sp.sort : "newest";
  const category = await getCategory(slug);
  if (!category) notFound();
  const result = await queryProducts({ q: "", category: slug, department: "", sizes: [], colors: [], sort, page });
  const site = siteUrl();
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site },
      { "@type": "ListItem", position: 2, name: category.name, item: `${site}/categories/${category.slug}` },
    ],
  };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <h1 className="font-display text-4xl">{category.name}</h1>
      {category.description ? <p className="mt-2 max-w-xl leading-7 text-muted-foreground">{category.description}</p> : null}
      <div className="mt-8"><ProductGrid products={result.products} /></div>
      {result.pages > 1 ? (
        <nav className="mt-10 flex gap-3" aria-label="Pagination">
          {Array.from({ length: result.pages }, (_, index) => index + 1).map((number) => (
            <Link key={number} href={number === 1 ? `/categories/${slug}` : `/categories/${slug}?page=${number}`} className={`grid h-10 w-10 place-items-center border ${number === result.page ? "bg-primary text-primary-foreground" : ""}`}>{number}</Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}

export default function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<div className="px-8 py-20 text-sm">Loading collection…</div>}>
      <CategoryScreen params={params} searchParams={searchParams} />
    </Suspense>
  );
}
