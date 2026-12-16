import { MediaImage } from "@/components/store/media-image";
import { deliveryMessage, formatInr, statusLabel } from "@/lib/commerce";

export type PublicOrder = {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  customerName: string;
  total: number;
  subtotal: number;
  shippingFee: number;
  discount: number;
  createdAt: string;
  address: { fullName: string; house: string; street: string; city: string; state: string; pinCode: string };
  items: { id: string; name: string; image: string | null; size: string; color: string; quantity: number; unitPrice: number; lineTotal: number }[];
};

export function OrderDetails({ order }: { order: PublicOrder }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Order {order.orderNumber}</p>
        <h1 className="mt-2 font-serif text-5xl">Thank you, {order.customerName.split(" ")[0]}</h1>
        <p className="mt-4 text-sm">{deliveryMessage(order.status)}</p>
        <ul className="mt-8 space-y-4">
          {order.items.map((item) => (
            <li key={item.id} className="flex gap-4 border-b border-border pb-4">
              <div className="relative h-24 w-16 bg-[#ebe8e2]"><MediaImage src={item.image} alt={item.name} sizes="80px" /></div>
              <div className="flex-1 text-sm">
                <p>{item.name}</p>
                <p className="text-muted-foreground">{[item.size, item.color].filter(Boolean).join(" / ") || "One size"} · Qty {item.quantity}</p>
                <p className="mt-1">{formatInr(item.unitPrice)}</p>
              </div>
              <p className="text-sm">{formatInr(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
      </div>
      <aside className="h-fit border border-border bg-white p-6 text-sm">
        <p className="text-[11px] uppercase tracking-[0.16em]">Delivery</p>
        <p className="mt-3 leading-6">{order.address.fullName}<br />{order.address.house}, {order.address.street}<br />{order.address.city}, {order.address.state} {order.address.pinCode}</p>
        <dl className="mt-6 space-y-2 border-t border-border pt-4">
          <div className="flex justify-between"><dt>Status</dt><dd>{statusLabel(order.status)}</dd></div>
          <div className="flex justify-between"><dt>Payment</dt><dd>Cash on Delivery · {statusLabel(order.paymentStatus)}</dd></div>
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatInr(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shippingFee === 0 ? "Free" : formatInr(order.shippingFee)}</dd></div>
          {order.discount > 0 ? <div className="flex justify-between"><dt>Savings</dt><dd>{formatInr(order.discount)}</dd></div> : null}
          <div className="flex justify-between text-base"><dt>Total</dt><dd>{formatInr(order.total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
