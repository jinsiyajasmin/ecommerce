import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function connectionString() {
  const url = process.env.NETLIFY_DB_URL || process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Add it to .env or your hosting environment.");
  }
  return url;
}

// Serverless hosts run many copies of the app, so each one keeps few connections.
function poolSize() {
  if (process.env.NETLIFY) return 1;
  if (process.env.VERCEL) return 5;
  return 10;
}

function createPrisma() {
  const adapter = new PrismaPg({
    connectionString: connectionString(),
    max: poolSize(),
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrisma();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export function isUniqueConflict(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: string }).code === "P2002";
}
