import Link from "next/link";
import { getDashboard } from "@/lib/admin-queries";
import { formatInr, statusLabel } from "@/lib/commerce";

export default async function DashboardPage() {
  const data = await getDashboard();
  const cards = [
    ["Total orders", String(data.totalOrders)],
    ["Pending", String(data.pending)],
    ["Confirmed", String(data.confirmed)],
    ["Processing", String(data.processing)],
    ["Shipped", String(data.shipped)],
    ["Delivered", String(data.delivered)],
    ["Cancelled", String(data.cancelled)],
    ["Products", String(data.productCount)],
    ["Low stock", String(data.lowStock)],
    ["Customers", String(data.customerCount)],
  ];
  return (
    <div>
      <h1 className="font-serif text-4xl">Overview</h1>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value]) => (
          <div key={label} className="border border-border bg-white p-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
            <p className="mt-2 font-serif text-3xl">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 border border-border bg-white p-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Revenue</p>
        <p className="mt-2 font-serif text-4xl">{formatInr(data.collected + data.pendingCash)}</p>
        <p className="mt-2 text-sm text-muted-foreground">{formatInr(data.collected)} collected · {formatInr(data.pendingCash)} pending COD. Cancelled orders are excluded.</p>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="font-serif text-3xl">Recent orders</h2>
          <div className="mt-4 overflow-x-auto border border-border bg-white">
            <table className="w-full text-sm">
              <tbody>
                {data.recent.length ? data.recent.map((order) => (
                  <tr key={order.id} className="border-t border-border">
                    <td className="p-3"><Link href={`/admin/orders/${order.id}`} className="underline">{order.orderNumber}</Link><div className="text-xs text-muted-foreground">{order.customer}</div></td>
                    <td className="p-3">{statusLabel(order.status)}</td>
                    <td className="p-3 text-right">{formatInr(order.total)}</td>
                  </tr>
                )) : <tr><td className="p-6 text-muted-foreground">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        <section>
          <h2 className="font-serif text-3xl">Best sellers</h2>
          <div className="mt-4 border border-border bg-white">
            {data.best.length ? data.best.map((item) => (
              <div key={item.name} className="flex justify-between border-t border-border p-3 text-sm first:border-t-0">
                <span>{item.name}</span>
                <span>{item.quantity} sold</span>
              </div>
            )) : <p className="p-6 text-sm text-muted-foreground">Sales will appear after the first orders.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
