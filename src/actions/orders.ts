"use server";

import type { OrderStatus, PaymentStatus, Prisma } from "@/generated/prisma/client";
import { touchStore } from "@/lib/cache-tags";
import { prisma } from "@/lib/db";
import { guardAction } from "@/actions/auth";

const STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

async function adjustStock(tx: Prisma.TransactionClient, items: { variantId: string | null; productId: string | null; quantity: number; productName: string }[], direction: "restore" | "reserve") {
  for (const item of items) {
    if (direction === "restore") {
      if (item.variantId) {
        await tx.productVariant.updateMany({
          where: { id: item.variantId },
          data: { stockQuantity: { increment: item.quantity } },
        });
      }
      if (item.productId) {
        await tx.product.updateMany({
          where: { id: item.productId },
          data: { stockQuantity: { increment: item.quantity } },
        });
      }
      continue;
    }
    if (item.variantId) {
      const reserved = await tx.productVariant.updateMany({
        where: { id: item.variantId, stockQuantity: { gte: item.quantity } },
        data: { stockQuantity: { decrement: item.quantity } },
      });
      if (reserved.count !== 1) throw new Error(`${item.productName} does not have enough stock to reopen this order.`);
    }
    if (item.productId) {
      const reserved = await tx.product.updateMany({
        where: { id: item.productId, stockQuantity: { gte: item.quantity } },
        data: { stockQuantity: { decrement: item.quantity } },
      });
      if (reserved.count !== 1 && item.variantId == null) {
        throw new Error(`${item.productName} does not have enough stock to reopen this order.`);
      }
    }
  }
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  await guardAction();
  if (!STATUSES.includes(status)) return { ok: false as const, error: "Unknown order status." };
  try {
    const slugs = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!order) throw new Error("Order not found.");
      if (order.status !== status) {
        if (status === "CANCELLED") await adjustStock(tx, order.items, "restore");
        if (order.status === "CANCELLED") await adjustStock(tx, order.items, "reserve");
        await tx.order.update({ where: { id }, data: { status } });
      }
      return order.items.map((item) => item.productSlug);
    });
    touchStore(slugs);
    return { ok: true as const };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update the order.";
    return { ok: false as const, error: message.includes("stock") || message.includes("found") ? message : "Could not update the order." };
  }
}

export async function updatePaymentStatus(id: string, paymentStatus: PaymentStatus) {
  await guardAction();
  if (paymentStatus !== "PENDING" && paymentStatus !== "COLLECTED") {
    return { ok: false as const, error: "Unknown payment status." };
  }
  await prisma.order.update({ where: { id }, data: { paymentStatus } });
  return { ok: true as const };
}
