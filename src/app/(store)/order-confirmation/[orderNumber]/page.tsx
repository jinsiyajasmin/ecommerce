import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderDetails } from "@/components/store/order-details";
import { hasDatabase } from "@/lib/database-url";
import { prisma } from "@/lib/db";
import { hasReceipt } from "@/lib/receipt";
import { money } from "@/lib/utils";

export const metadata: Metadata = { title: "Order confirmation", robots: { index: false, follow: false } };

async function Receipt({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const allowed = hasDatabase() && (await hasReceipt(orderNumber));
  if (!allowed) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl">Order placed</h1>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">This receipt is available on the device that placed the order. If you need help with the order, contact us with your order number.</p>
        <Link href="/contact" className="mt-8 inline-flex h-11 items-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground">Contact us</Link>
      </div>
    );
  }
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { customer: true, address: true, items: true },
  });
  if (!order) return <p className="px-8 py-20">We could not find that order.</p>;
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 md:px-8">
      <OrderDetails
        order={{
          orderNumber: order.orderNumber,
          status: order.status,
          paymentStatus: order.paymentStatus,
          customerName: order.customer.name,
          total: money(order.total),
          subtotal: money(order.subtotal),
          shippingFee: money(order.shippingFee),
          discount: money(order.discount),
          createdAt: order.createdAt.toISOString(),
          address: order.address,
          items: order.items.map((item) => ({
            id: item.id,
            name: item.productName,
            image: item.imageUrl,
            size: item.size,
            color: item.color,
            quantity: item.quantity,
            unitPrice: money(item.unitPrice),
            lineTotal: money(item.lineTotal),
          })),
        }}
      />
    </div>
  );
}

export default function ConfirmationPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  return (
    <Suspense fallback={<div className="px-8 py-20">Loading your receipt…</div>}>
      <Receipt params={params} />
    </Suspense>
  );
}
