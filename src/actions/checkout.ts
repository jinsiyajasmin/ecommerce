"use server";

import { randomBytes } from "node:crypto";
import { calculateShipping, createOrderNumber, isValidIndianMobile, lineTotal, normalizePhone, roundMoney, savingsAmount } from "@/lib/commerce";
import { touchStore } from "@/lib/cache-tags";
import { hasDatabase } from "@/lib/database-url";
import { isUniqueConflict, prisma } from "@/lib/db";
import { assertRateLimit, clientKey } from "@/lib/rate-limit";
import { setReceiptCookie } from "@/lib/receipt";
import { cleanText, money } from "@/lib/utils";
import { cartLineSchema, checkoutSchema } from "@/lib/validators";

async function loadLines(items: { productId: string; variantId: string; quantity: number }[]) {
  const lines = [];
  for (const item of items) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: item.variantId },
      include: {
        product: {
          include: {
            images: { orderBy: { sortOrder: "asc" }, take: 1 },
            category: { select: { isActive: true } },
          },
        },
      },
    });
    if (!variant || !variant.isActive || variant.productId !== item.productId || !variant.product.isActive || !variant.product.category.isActive) {
      return { ok: false as const, error: "A product in your cart is no longer available." };
    }
    if (variant.stockQuantity < item.quantity) {
      return { ok: false as const, error: `${variant.product.name} does not have enough stock for that quantity.` };
    }
    const unitPrice = variant.priceOverride == null ? money(variant.product.sellingPrice) : money(variant.priceOverride);
    const original = variant.product.originalPrice == null ? null : money(variant.product.originalPrice);
    lines.push({
      variant,
      unitPrice,
      original,
      quantity: item.quantity,
      image: variant.product.images[0]?.url ?? null,
    });
  }
  return { ok: true as const, lines };
}

function totals(lines: { unitPrice: number; original: number | null; quantity: number }[], fee: number, threshold: number) {
  const subtotal = roundMoney(lines.reduce((sum, line) => sum + lineTotal(line.unitPrice, line.quantity), 0));
  const savings = roundMoney(lines.reduce((sum, line) => sum + savingsAmount(line.unitPrice, line.original, line.quantity), 0));
  const shippingFee = calculateShipping(subtotal, fee, threshold);
  return { subtotal, savings, shippingFee, total: roundMoney(subtotal + shippingFee) };
}

async function shippingRules() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "default" } });
  return {
    fee: settings ? money(settings.shippingFee) : 99,
    threshold: settings ? money(settings.freeShippingThreshold) : 1999,
  };
}

export async function quoteCart(items: unknown) {
  if (!hasDatabase()) return { ok: false as const, error: "Online ordering is not open yet." };
  const parsed = cartLineSchema.array().min(1).max(30).safeParse(items);
  if (!parsed.success) return { ok: false as const, error: "Your cart needs at least one available product." };
  const loaded = await loadLines(parsed.data);
  if (!loaded.ok) return loaded;
  const rules = await shippingRules();
  const summary = totals(loaded.lines, rules.fee, rules.threshold);
  return {
    ok: true as const,
    ...summary,
    freeShippingThreshold: rules.threshold,
    lines: loaded.lines.map((line) => ({
      variantId: line.variant.id,
      name: line.variant.product.name,
      image: line.image,
      size: line.variant.size,
      color: line.variant.color,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      lineTotal: lineTotal(line.unitPrice, line.quantity),
      stock: line.variant.stockQuantity,
    })),
  };
}

export async function placeOrder(input: unknown) {
  if (!hasDatabase()) return { ok: false as const, error: "Online ordering is not open yet." };
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the delivery details." };
  }
  const data = parsed.data;
  if (!isValidIndianMobile(data.phone)) {
    return { ok: false as const, error: "Enter a valid 10-digit mobile number." };
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return { ok: false as const, error: "Enter a valid email or leave it blank." };
  }
  const ip = await clientKey();
  const allowed = await assertRateLimit(`checkout:${ip}`, 8, 10 * 60 * 1000);
  if (!allowed) return { ok: false as const, error: "Too many attempts. Please wait a few minutes." };

  try {
    const orderNumber = await prisma.$transaction(async (tx) => {
      const settings = await tx.storeSettings.findUnique({ where: { id: "default" } });
      const fee = settings ? money(settings.shippingFee) : 99;
      const threshold = settings ? money(settings.freeShippingThreshold) : 1999;
      const prepared = [];

      for (const item of data.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
          include: {
            product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, category: true } },
          },
        });
        if (!variant || !variant.isActive || variant.productId !== item.productId || !variant.product.isActive || !variant.product.category.isActive) {
          throw new Error("A product in your cart is no longer available.");
        }
        const reserved = await tx.productVariant.updateMany({
          where: { id: variant.id, isActive: true, stockQuantity: { gte: item.quantity } },
          data: { stockQuantity: { decrement: item.quantity } },
        });
        if (reserved.count !== 1) throw new Error(`${variant.product.name} does not have enough stock.`);
        await tx.product.update({
          where: { id: variant.productId },
          data: { stockQuantity: { decrement: item.quantity } },
        });
        const unitPrice = variant.priceOverride == null ? money(variant.product.sellingPrice) : money(variant.priceOverride);
        prepared.push({
          variant,
          unitPrice,
          original: variant.product.originalPrice == null ? null : money(variant.product.originalPrice),
          quantity: item.quantity,
          image: variant.product.images[0]?.url ?? null,
        });
      }

      const summary = totals(prepared, fee, threshold);
      const phone = normalizePhone(data.phone);
      const customer = await tx.customer.upsert({
        where: { phone },
        create: {
          name: cleanText(data.fullName),
          phone,
          email: data.email ? cleanText(data.email).toLowerCase() : null,
        },
        update: {
          name: cleanText(data.fullName),
          email: data.email ? cleanText(data.email).toLowerCase() : null,
        },
      });
      const address = await tx.address.create({
        data: {
          customerId: customer.id,
          fullName: cleanText(data.fullName),
          phone,
          house: cleanText(data.house),
          street: cleanText(data.street),
          city: cleanText(data.city),
          state: cleanText(data.state),
          pinCode: data.pinCode,
          instructions: data.instructions ? cleanText(data.instructions) : null,
        },
      });

      let createdNumber = "";
      for (let attempt = 0; attempt < 4; attempt += 1) {
        createdNumber = createOrderNumber(new Date(), randomBytes(3).toString("hex"));
        try {
          await tx.order.create({
            data: {
              orderNumber: createdNumber,
              customerId: customer.id,
              addressId: address.id,
              paymentMethod: "COD",
              paymentStatus: "PENDING",
              status: "PENDING",
              subtotal: summary.subtotal,
              shippingFee: summary.shippingFee,
              discount: summary.savings,
              total: summary.total,
              notes: data.instructions ? cleanText(data.instructions) : null,
              items: {
                create: prepared.map((line) => ({
                  productId: line.variant.productId,
                  variantId: line.variant.id,
                  productName: line.variant.product.name,
                  productSlug: line.variant.product.slug,
                  imageUrl: line.image,
                  size: line.variant.size,
                  color: line.variant.color,
                  sku: line.variant.sku,
                  quantity: line.quantity,
                  unitPrice: line.unitPrice,
                  originalUnitPrice: line.original,
                  lineTotal: lineTotal(line.unitPrice, line.quantity),
                })),
              },
            },
          });
          break;
        } catch (error) {
          if (!isUniqueConflict(error) || attempt === 3) throw error;
        }
      }

      return { orderNumber: createdNumber, slugs: prepared.map((line) => line.variant.product.slug) };
    }, { timeout: 20000 });

    await setReceiptCookie(orderNumber.orderNumber);
    touchStore(orderNumber.slugs);
    return { ok: true as const, orderNumber: orderNumber.orderNumber };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("stock") || message.includes("available") || message.includes("cart")) {
      return { ok: false as const, error: message };
    }
    console.error(error);
    return { ok: false as const, error: "Could not place the order. Please try again." };
  }
}
