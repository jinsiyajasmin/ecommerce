import { createHash, randomBytes } from "node:crypto";
import { compare, hash } from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AdminRole } from "@/generated/prisma/client";
import { hasDatabase } from "@/lib/database-url";
import { prisma } from "@/lib/db";
import { ADMIN_COOKIE } from "@/lib/session";

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

let dummyHashPromise: Promise<string> | null = null;

function dummyHash() {
  dummyHashPromise ??= hash("aurelle-invalid-login", 12);
  return dummyHashPromise;
}

export async function verifyPassword(password: string, passwordHash: string | null) {
  if (!passwordHash) {
    await compare(password, await dummyHash());
    return false;
  }
  return compare(password, passwordHash);
}

export async function hashPassword(password: string) {
  return hash(password, 12);
}

export async function createSession(adminId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_MS);
  await prisma.adminSession.create({
    data: { adminId, tokenHash: hashToken(token), expiresAt },
  });
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentAdmin() {
  const jar = await cookies();
  if (!hasDatabase()) return null;
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { admin: true },
  });
  if (!session || session.expiresAt.getTime() <= Date.now()) {
    if (session) {
      await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => undefined);
    }
    return null;
  }
  return session.admin;
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    const jar = await cookies();
    jar.delete(ADMIN_COOKIE);
    redirect("/admin/login");
  }
  return admin;
}

export function assertStoreAccess(role: AdminRole) {
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    throw new Error("You do not have permission to manage the store.");
  }
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (token && hasDatabase()) {
    await prisma.adminSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  jar.delete(ADMIN_COOKIE);
}
