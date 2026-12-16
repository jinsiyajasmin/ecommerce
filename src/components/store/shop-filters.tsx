"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ShopQuery } from "@/lib/commerce";

type Facets = {
  categories: { name: string; slug: string; department: string }[];
  sizes: string[];
  colors: { name: string; hex: string | null }[];
  minPrice: number;
  maxPrice: number;
};

export function ShopFilters({ query, facets }: { query: ShopQuery; facets: Facets }) {
  const router = useRouter();
  const [min, setMin] = useState(query.min?.toString() ?? "");
  const [max, setMax] = useState(query.max?.toString() ?? "");
  const [open, setOpen] = useState(false);

  function push(next: Partial<ShopQuery>) {
    const merged: ShopQuery = { ...query, ...next, page: next.page ?? 1 };
    const params = new URLSearchParams();
    if (merged.q) params.set("q", merged.q);
    if (merged.category) params.set("category", merged.category);
    if (merged.department) params.set("department", merged.department);
    if (merged.min != null) params.set("min", String(merged.min));
    if (merged.max != null) params.set("max", String(merged.max));
    if (merged.sizes.length) params.set("size", merged.sizes.join(","));
    if (merged.colors.length) params.set("color", merged.colors.join(","));
    if (merged.sort !== "newest") params.set("sort", merged.sort);
    if (merged.page > 1) params.set("page", String(merged.page));
    const href = params.size ? `/shop?${params}` : "/shop";
    router.push(href);
  }

  function toggle(list: string[], value: string) {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
  }

  const panel = (
    <div className="space-y-8 text-sm">
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em]">Category</p>
        <ul className="mt-3 space-y-2">
          <li><button type="button" className={!query.category ? "underline" : ""} onClick={() => push({ category: "" })}>All</button></li>
          {facets.categories.map((category) => (
            <li key={category.slug}>
              <button type="button" className={query.category === category.slug ? "underline" : ""} onClick={() => push({ category: category.slug })}>
                {category.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          push({ min: min ? Number(min) : undefined, max: max ? Number(max) : undefined });
        }}
      >
        <p className="text-[11px] uppercase tracking-[0.16em]">Price</p>
        <div className="flex gap-2">
          <input value={min} onChange={(event) => setMin(event.target.value)} inputMode="numeric" placeholder={String(facets.minPrice)} className="h-10 w-full border border-border px-2" aria-label="Minimum price" />
          <input value={max} onChange={(event) => setMax(event.target.value)} inputMode="numeric" placeholder={String(facets.maxPrice)} className="h-10 w-full border border-border px-2" aria-label="Maximum price" />
        </div>
        <button className="text-[11px] uppercase tracking-[0.16em] underline">Apply</button>
      </form>
      {facets.sizes.length ? (
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em]">Size</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {facets.sizes.map((size) => (
              <button key={size} type="button" onClick={() => push({ sizes: toggle(query.sizes, size) })} className={`h-9 min-w-9 border px-2 ${query.sizes.includes(size) ? "border-foreground bg-foreground text-primary-foreground" : "border-border"}`}>
                {size}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {facets.colors.length ? (
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em]">Colour</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {facets.colors.map((color) => (
              <button key={color.name} type="button" title={color.name} onClick={() => push({ colors: toggle(query.colors, color.name) })} className={`h-7 w-7 rounded-full border ${query.colors.includes(color.name) ? "ring-1 ring-foreground ring-offset-2" : "border-border"}`} style={{ background: color.hex || "#ccc" }} />
            ))}
          </div>
        </div>
      ) : null}
      <button type="button" className="text-[11px] uppercase tracking-[0.16em] underline" onClick={() => router.push("/shop")}>Clear</button>
    </div>
  );

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4 lg:hidden">
        <button type="button" className="h-10 border border-foreground px-4 text-[11px] uppercase tracking-[0.16em]" onClick={() => setOpen(true)}>Filters</button>
      </div>
      <aside className="hidden lg:block">{panel}</aside>
      {open ? (
        <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="h-full w-[min(100%,22rem)] overflow-auto bg-white p-6" onClick={(event) => event.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <p className="font-serif text-3xl">Filters</p>
              <button type="button" onClick={() => setOpen(false)}>Close</button>
            </div>
            {panel}
          </div>
        </div>
      ) : null}
    </>
  );
}
