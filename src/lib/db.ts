import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { databaseUrl } from "@/lib/database-url";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Serverless hosts run many copies of the app, so each one keeps few connections.
function poolSize() {
  if (process.env.NETLIFY) return 1;
  if (process.env.VERCEL) return 5;
  return 10;
}

function createPrisma() {
  const adapter = new PrismaPg({
    // Nothing connects until the first query, and callers check hasDatabase() before querying.
    connectionString: databaseUrl() ?? "postgresql://database-url-is-not-set.invalid/none",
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
