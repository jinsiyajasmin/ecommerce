"use server";

import { deliveryMessage, isValidIndianMobile, normalizePhone, statusLabel } from "@/lib/commerce";
import { prisma } from "@/lib/db";
import { assertRateLimit, clientKey } from "@/lib/rate-limit";
import { money } from "@/lib/utils";
import { trackSchema } from "@/lib/validators";

export async function trackOrder(input: unknown) {
  const parsed = trackSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Enter your order number and phone number." };
  const ip = await clientKey();
  const allowed = await assertRateLimit(`track:${ip}`, 12, 10 * 60 * 1000);
  if (!allowed) return { ok: false as const, error: "Too many lookups. Please wait a few minutes." };
  if (!isValidIndianMobile(parsed.data.phone)) {
    return { ok: false as const, error: "We could not find an order with those details." };
  }

  const order = await prisma.order.findFirst({
    where: {
      orderNumber: parsed.data.orderNumber.trim().toUpperCase(),
      customer: { phone: normalizePhone(parsed.data.phone) },
    },
    include: { customer: true, address: true, items: true },
  });
  if (!order) return { ok: false as const, error: "We could not find an order with those details." };

  return {
    ok: true as const,
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      statusLabel: statusLabel(order.status),
      paymentMethod: "Cash on Delivery",
      paymentStatus: statusLabel(order.paymentStatus),
      customerName: order.customer.name,
      total: money(order.total),
      subtotal: money(order.subtotal),
      shippingFee: money(order.shippingFee),
      discount: money(order.discount),
      delivery: deliveryMessage(order.status),
      createdAt: order.createdAt.toISOString(),
      address: {
        fullName: order.address.fullName,
        house: order.address.house,
        street: order.address.street,
        city: order.address.city,
        state: order.address.state,
        pinCode: order.address.pinCode,
      },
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
    },
  };
}
