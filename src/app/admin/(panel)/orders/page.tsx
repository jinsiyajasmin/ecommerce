import Link from "next/link";
import { listOrders } from "@/lib/admin-queries";
import { formatInr, statusLabel } from "@/lib/commerce";

const statuses = ["", "PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const payment = typeof sp.payment === "string" ? sp.payment : "";
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : "1") || 1);
  const data = await listOrders({ q, status, payment, page });
  return (
    <div>
      <h1 className="font-serif text-4xl">Orders</h1>
      <form className="mt-6 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Order, name, or phone" className="h-11 min-w-56 border border-border bg-white px-3" />
        <select name="status" defaultValue={status} className="h-11 border border-border bg-white px-3">
          {statuses.map((item) => <option key={item || "all"} value={item}>{item ? statusLabel(item) : "All statuses"}</option>)}
        </select>
        <select name="payment" defaultValue={payment} className="h-11 border border-border bg-white px-3">
          <option value="">All payments</option>
          <option value="PENDING">COD pending</option>
          <option value="COLLECTED">COD collected</option>
        </select>
        <button className="h-11 border border-foreground px-4 text-[11px] uppercase tracking-[0.16em]">Filter</button>
      </form>
      <div className="mt-4 overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <tr>
              <th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Phone</th><th className="p-3">Date</th><th className="p-3">Items</th><th className="p-3">Total</th><th className="p-3">Payment</th><th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.orders.length ? data.orders.map((order) => (
              <tr key={order.id} className="border-t border-border">
                <td className="p-3"><Link className="underline" href={`/admin/orders/${order.id}`}>{order.orderNumber}</Link></td>
                <td className="p-3">{order.customer}</td>
                <td className="p-3">{order.phone}</td>
                <td className="p-3">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(order.createdAt))}</td>
                <td className="p-3">{order.items}</td>
                <td className="p-3">{formatInr(order.total)}</td>
                <td className="p-3">{order.paymentMethod} · {statusLabel(order.paymentStatus)}</td>
                <td className="p-3">{statusLabel(order.status)}</td>
              </tr>
            )) : <tr><td className="p-8 text-muted-foreground" colSpan={8}>No orders match.</td></tr>}
          </tbody>
        </table>
      </div>
      {data.pages > 1 ? (
        <div className="mt-4 flex gap-2">
          {Array.from({ length: data.pages }, (_, index) => index + 1).map((number) => (
            <Link key={number} href={`/admin/orders?q=${encodeURIComponent(q)}&status=${status}&payment=${payment}&page=${number}`} className={`grid h-9 w-9 place-items-center border bg-white ${number === page ? "bg-foreground text-white" : ""}`}>{number}</Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
