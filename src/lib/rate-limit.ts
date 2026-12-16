import { headers } from "next/headers";
import { prisma } from "@/lib/db";

export async function clientKey() {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (forwarded || headerList.get("x-real-ip") || "local").slice(0, 80);
}

export async function assertRateLimit(key: string, limit: number, windowMs: number) {
  const since = new Date(Date.now() - windowMs);
  const count = await prisma.rateLimitEvent.count({
    where: { key, createdAt: { gte: since } },
  });
  if (count >= limit) return false;
  await prisma.rateLimitEvent.create({ data: { key: key.slice(0, 180) } });
  if (Math.random() < 0.02) {
    await prisma.rateLimitEvent.deleteMany({
      where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    });
  }
  return true;
}
