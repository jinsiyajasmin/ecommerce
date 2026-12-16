import Link from "next/link";
import { listCustomers } from "@/lib/admin-queries";
import { formatInr } from "@/lib/commerce";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : "1") || 1);
  const data = await listCustomers(q, page);
  return (
    <div>
      <h1 className="font-serif text-4xl">Customers</h1>
      <p className="mt-2 text-sm text-muted-foreground">Built from checkout details. Guests are not asked to register.</p>
      <form className="mt-6 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Name, phone, or email" className="h-11 w-full max-w-sm border border-border bg-white px-3" />
        <button className="h-11 border border-foreground px-4 text-[11px] uppercase tracking-[0.16em]">Search</button>
      </form>
      <div className="mt-4 overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <tr><th className="p-3">Name</th><th className="p-3">Phone</th><th className="p-3">Email</th><th className="p-3">Orders</th><th className="p-3">Spent</th><th className="p-3">Latest</th></tr>
          </thead>
          <tbody>
            {data.customers.length ? data.customers.map((customer) => (
              <tr key={customer.id} className="border-t border-border">
                <td className="p-3">{customer.name}</td>
                <td className="p-3">{customer.phone}</td>
                <td className="p-3">{customer.email || "—"}</td>
                <td className="p-3">{customer.orders}</td>
                <td className="p-3">{formatInr(customer.spent)}</td>
                <td className="p-3">{customer.latest ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(customer.latest)) : "—"}</td>
              </tr>
            )) : <tr><td className="p-8 text-muted-foreground" colSpan={6}>No customers yet.</td></tr>}
          </tbody>
        </table>
      </div>
      {data.pages > 1 ? <div className="mt-4 flex gap-2">{Array.from({ length: data.pages }, (_, index) => <Link key={index} href={`/admin/customers?q=${encodeURIComponent(q)}&page=${index + 1}`} className="grid h-9 w-9 place-items-center border bg-white">{index + 1}</Link>)}</div> : null}
    </div>
  );
}
