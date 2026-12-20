import "dotenv/config";
import { execSync } from "node:child_process";
import { hasDatabase } from "../src/lib/database-url";

const run = (command: string) => execSync(command, { stdio: "inherit" });

try {
  run("prisma generate");
  if (hasDatabase()) {
    run("prisma migrate deploy");
    run("prisma db seed");
  } else {
    console.warn("No usable DATABASE_URL. Building a browse-only preview with the sample juices: no orders, no admin.");
  }
  run("next build");
} catch {
  // The failing command has already printed its own error.
  process.exit(1);
}
