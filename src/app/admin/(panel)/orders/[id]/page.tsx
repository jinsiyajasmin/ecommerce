import { notFound } from "next/navigation";
import { OrderActions } from "@/components/admin/order-actions";
import { MediaImage } from "@/components/store/media-image";
import { getOrder } from "@/lib/admin-queries";
import { formatInr, statusLabel } from "@/lib/commerce";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.createdAt))}</p>
        <h1 className="mt-2 font-serif text-4xl">{order.orderNumber}</h1>
        <p className="mt-2 text-sm">{order.customer.name} · {order.customer.phone}{order.customer.email ? ` · ${order.customer.email}` : ""}</p>
        <p className="mt-2 text-sm text-muted-foreground">{order.address.house}, {order.address.street}, {order.address.city}, {order.address.state} {order.address.pinCode}</p>
        {order.notes ? <p className="mt-2 text-sm">Note: {order.notes}</p> : null}
        <ul className="mt-8 space-y-4">
          {order.items.map((item) => (
            <li key={item.id} className="flex gap-4 border-b border-border pb-4">
              <div className="relative h-20 w-16 bg-[#ebe8e2]"><MediaImage src={item.imageUrl} alt="" sizes="64px" /></div>
              <div className="flex-1 text-sm">
                <p>{item.productName}</p>
                <p className="text-muted-foreground">{[item.size, item.color].filter(Boolean).join(" / ") || "One size"} · {item.sku} · Qty {item.quantity}</p>
              </div>
              <p className="text-sm">{formatInr(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-6 max-w-sm space-y-2 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatInr(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{formatInr(order.shippingFee)}</dd></div>
          <div className="flex justify-between"><dt>Savings</dt><dd>{formatInr(order.discount)}</dd></div>
          <div className="flex justify-between text-base"><dt>Total</dt><dd>{formatInr(order.total)}</dd></div>
          <div className="flex justify-between"><dt>Payment</dt><dd>Cash on Delivery · {statusLabel(order.paymentStatus)}</dd></div>
        </dl>
      </div>
      <OrderActions id={order.id} status={order.status} paymentStatus={order.paymentStatus} />
    </div>
  );
}
