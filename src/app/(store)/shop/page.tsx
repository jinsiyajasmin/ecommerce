import Link from "next/link";
import { Suspense } from "react";
import { ShopFilters } from "@/components/store/shop-filters";
import { ProductGrid } from "@/components/store/product-card";
import { parseShopQuery, type ShopQuery } from "@/lib/commerce";
import { getShopFacets, queryProducts } from "@/lib/catalog";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All pickles",
  description: "Vegetable, fish, prawn, and meat pickles, plus combo packs.",
  alternates: { canonical: "/shop" },
};

function hrefFor(query: ShopQuery, page: number) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.department) params.set("department", query.department);
  if (query.min != null) params.set("min", String(query.min));
  if (query.max != null) params.set("max", String(query.max));
  if (query.sizes.length) params.set("size", query.sizes.join(","));
  if (query.colors.length) params.set("color", query.colors.join(","));
  if (query.sort !== "newest") params.set("sort", query.sort);
  if (page > 1) params.set("page", String(page));
  const value = params.toString();
  return value ? `/shop?${value}` : "/shop";
}

async function ShopScreen({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = parseShopQuery(await searchParams);
  const [facets, result] = await Promise.all([getShopFacets(), queryProducts(query)]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-4xl">All pickles</h1>
          <p className="mt-2 text-sm text-muted-foreground">{result.total} {result.total === 1 ? "product" : "products"}</p>
        </div>
        <form action="/shop" className="flex gap-2">
          <input type="hidden" name="q" value={query.q} />
          <input type="hidden" name="category" value={query.category} />
          <input type="hidden" name="department" value={query.department} />
          <input type="hidden" name="size" value={query.sizes.join(",")} />
          <input type="hidden" name="color" value={query.colors.join(",")} />
          {query.min != null ? <input type="hidden" name="min" value={query.min} /> : null}
          {query.max != null ? <input type="hidden" name="max" value={query.max} /> : null}
          <label className="text-xs text-muted-foreground">
            Sort
            <select name="sort" defaultValue={query.sort} className="mt-1 block h-10 border border-border bg-white px-2 text-sm text-foreground">
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
          <button className="self-end h-10 rounded-lg border border-foreground px-4 text-sm font-semibold">Apply</button>
        </form>
      </div>
      <div className="lg:grid lg:grid-cols-[200px_1fr] lg:gap-10">
        <ShopFilters query={query} facets={facets} />
        <div>
          <ProductGrid products={result.products} columns={3} />
          {result.pages > 1 ? (
            <nav className="mt-10 flex justify-center gap-3 text-sm" aria-label="Pagination">
              {Array.from({ length: result.pages }, (_, index) => index + 1).map((page) => (
                <Link key={page} href={hrefFor(query, page)} className={`h-10 w-10 grid place-items-center border ${page === result.page ? "border-foreground bg-primary text-primary-foreground" : "border-border"}`} aria-current={page === result.page ? "page" : undefined}>{page}</Link>
              ))}
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<div className="px-8 py-20 text-sm text-muted-foreground">Loading pickles…</div>}>
      <ShopScreen searchParams={searchParams} />
    </Suspense>
  );
}
