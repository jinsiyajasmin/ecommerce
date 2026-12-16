import type { OrderStatus, PaymentStatus, Prisma } from "@/generated/prisma/client";
import { LOW_STOCK } from "@/lib/commerce";
import { prisma } from "@/lib/db";
import { money } from "@/lib/utils";

const PAGE = 12;

export async function getDashboard() {
  const [statusGroups, productCount, lowStock, customerCount, collected, pendingCash, recent, best] = await Promise.all([
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.product.count(),
    prisma.product.count({ where: { isActive: true, stockQuantity: { lte: LOW_STOCK } } }),
    prisma.customer.count(),
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" }, paymentStatus: "COLLECTED" },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" }, paymentStatus: "PENDING" },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { customer: true, items: { select: { id: true } } },
    }),
    prisma.orderItem.groupBy({
      by: ["productName"],
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
  ]);

  const count = (status: OrderStatus) => statusGroups.find((group) => group.status === status)?._count._all ?? 0;
  const totalOrders = statusGroups.reduce((sum, group) => sum + group._count._all, 0);
  return {
    totalOrders,
    pending: count("PENDING"),
    confirmed: count("CONFIRMED"),
    shipped: count("SHIPPED"),
    delivered: count("DELIVERED"),
    cancelled: count("CANCELLED"),
    processing: count("PROCESSING"),
    productCount,
    lowStock,
    customerCount,
    collected: money(collected._sum.total),
    pendingCash: money(pendingCash._sum.total),
    recent: recent.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customer: order.customer.name,
      phone: order.customer.phone,
      total: money(order.total),
      status: order.status,
      paymentStatus: order.paymentStatus,
      items: order.items.length,
      createdAt: order.createdAt.toISOString(),
    })),
    best: best.map((row) => ({
      name: row.productName,
      quantity: row._sum.quantity ?? 0,
      total: money(row._sum.lineTotal),
    })),
  };
}

export async function listAdminProducts(q: string, page: number) {
  const where: Prisma.ProductWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { sku: { contains: q, mode: "insensitive" } },
          { slug: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};
  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: { category: true, images: { where: { isPrimary: true }, take: 1 } },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PAGE,
      take: PAGE,
    }),
  ]);
  return {
    total,
    pages: Math.max(1, Math.ceil(total / PAGE)),
    products: rows.map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      category: product.category.name,
      sellingPrice: money(product.sellingPrice),
      stockQuantity: product.stockQuantity,
      isActive: product.isActive,
      isFeatured: product.isFeatured,
      isNewArrival: product.isNewArrival,
      isBestseller: product.isBestseller,
      image: product.images[0]?.url ?? null,
    })),
  };
}

export async function getAdminProduct(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { sku: "asc" } },
    },
  });
}

export async function listAdminCategories() {
  const rows = await prisma.category.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    imageUrl: row.imageUrl ?? "",
    imagePublicId: row.imagePublicId,
    department: row.department,
    displayOrder: row.displayOrder,
    isActive: row.isActive,
    productCount: row._count.products,
  }));
}

export async function listOrders(input: { q: string; status: string; payment: string; page: number }) {
  const where: Prisma.OrderWhereInput = {
    ...(input.status ? { status: input.status as OrderStatus } : {}),
    ...(input.payment ? { paymentStatus: input.payment as PaymentStatus } : {}),
    ...(input.q
      ? {
          OR: [
            { orderNumber: { contains: input.q, mode: "insensitive" } },
            { customer: { name: { contains: input.q, mode: "insensitive" } } },
            { customer: { phone: { contains: input.q.replace(/\D/g, "") || input.q } } },
          ],
        }
      : {}),
  };
  const [total, rows] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: { customer: true, items: true },
      orderBy: { createdAt: "desc" },
      skip: (input.page - 1) * PAGE,
      take: PAGE,
    }),
  ]);
  return {
    total,
    pages: Math.max(1, Math.ceil(total / PAGE)),
    orders: rows.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customer: order.customer.name,
      phone: order.customer.phone,
      createdAt: order.createdAt.toISOString(),
      items: order.items.reduce((sum, item) => sum + item.quantity, 0),
      total: money(order.total),
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      status: order.status,
    })),
  };
}

export async function getOrder(id: string) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { customer: true, address: true, items: true },
  });
  if (!order) return null;
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    subtotal: money(order.subtotal),
    shippingFee: money(order.shippingFee),
    discount: money(order.discount),
    total: money(order.total),
    notes: order.notes,
    createdAt: order.createdAt.toISOString(),
    customer: { name: order.customer.name, phone: order.customer.phone, email: order.customer.email },
    address: order.address,
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      productSlug: item.productSlug,
      imageUrl: item.imageUrl,
      size: item.size,
      color: item.color,
      sku: item.sku,
      quantity: item.quantity,
      unitPrice: money(item.unitPrice),
      lineTotal: money(item.lineTotal),
    })),
  };
}

export async function listCustomers(q: string, page: number) {
  const where: Prisma.CustomerWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { phone: { contains: q.replace(/\D/g, "") || q } },
          { email: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};
  const [total, rows] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      include: { orders: { select: { total: true, status: true, createdAt: true } } },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PAGE,
      take: PAGE,
    }),
  ]);
  return {
    total,
    pages: Math.max(1, Math.ceil(total / PAGE)),
    customers: rows.map((customer) => {
      const active = customer.orders.filter((order) => order.status !== "CANCELLED");
      const latest = customer.orders.reduce<Date | null>((latestDate, order) => {
        if (!latestDate || order.createdAt > latestDate) return order.createdAt;
        return latestDate;
      }, null);
      return {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        orders: customer.orders.length,
        spent: active.reduce((sum, order) => sum + money(order.total), 0),
        latest: latest ? latest.toISOString() : null,
      };
    }),
  };
}

export async function getSettingsRow() {
  return prisma.storeSettings.findUnique({ where: { id: "default" } });
}

export async function categoryOptions() {
  return prisma.category.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] });
}
