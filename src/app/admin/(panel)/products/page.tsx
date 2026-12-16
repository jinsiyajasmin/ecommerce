import Link from "next/link";
import { ProductTable } from "@/components/admin/product-table";
import { listAdminProducts } from "@/lib/admin-queries";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : "1") || 1);
  const data = await listAdminProducts(q, page);
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-4xl">Products</h1>
        <Link href="/admin/products/new" className="inline-flex h-11 items-center bg-foreground px-5 text-[11px] uppercase tracking-[0.16em] text-primary-foreground">Add product</Link>
      </div>
      <form className="mb-4 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search name or SKU" className="h-11 w-full max-w-sm border border-border bg-white px-3" />
        <button className="h-11 border border-foreground px-4 text-[11px] uppercase tracking-[0.16em]">Search</button>
      </form>
      <ProductTable products={data.products} />
      {data.pages > 1 ? (
        <div className="mt-4 flex gap-2 text-sm">
          {Array.from({ length: data.pages }, (_, index) => index + 1).map((number) => (
            <Link key={number} href={q ? `/admin/products?q=${encodeURIComponent(q)}&page=${number}` : `/admin/products?page=${number}`} className={`grid h-9 w-9 place-items-center border ${number === page ? "bg-foreground text-white" : "bg-white"}`}>{number}</Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
