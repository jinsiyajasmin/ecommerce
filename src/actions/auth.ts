"use server";

import { redirect } from "next/navigation";
import { assertStoreAccess, createSession, destroySession, requireAdmin, verifyPassword } from "@/lib/auth";
import { hasDatabase } from "@/lib/database-url";
import { prisma } from "@/lib/db";
import { assertRateLimit, clientKey } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators";

export async function login(input: { email: string; password: string }) {
  if (!hasDatabase()) return { ok: false as const, error: "The admin needs a database. Connect one to this site, then redeploy." };
  const parsed = loginSchema.safeParse(input);
  const email = parsed.success ? parsed.data.email.toLowerCase() : String(input.email || "").toLowerCase().slice(0, 160);
  const ip = await clientKey();
  const allowed = await assertRateLimit(`login:${ip}:${email}`, 8, 15 * 60 * 1000);
  if (!allowed) return { ok: false as const, error: "Too many attempts. Try again in a few minutes." };
  if (!parsed.success) return { ok: false as const, error: "Enter a valid email and password." };

  const admin = await prisma.admin.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  const valid = await verifyPassword(parsed.data.password, admin?.passwordHash ?? null);
  if (!admin || !valid) return { ok: false as const, error: "Invalid email or password." };
  assertStoreAccess(admin.role);
  await createSession(admin.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function guardAction() {
  const admin = await requireAdmin();
  assertStoreAccess(admin.role);
  return admin;
}
