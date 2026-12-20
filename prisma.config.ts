import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations need a direct connection. Neon on Vercel provides one as DATABASE_URL_UNPOOLED.
const url = process.env.NETLIFY_DB_URL || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: url ?? "postgresql://127.0.0.1:5432/aurelle",
  },
});
