import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "order_receipt";

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not set");
  return value;
}

export function signOrder(orderNumber: string) {
  return createHmac("sha256", secret()).update(orderNumber).digest("hex");
}

export async function setReceiptCookie(orderNumber: string) {
  const jar = await cookies();
  jar.set(COOKIE, `${orderNumber}.${signOrder(orderNumber)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export async function hasReceipt(orderNumber: string) {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return false;
  const dot = raw.lastIndexOf(".");
  if (dot <= 0) return false;
  const number = raw.slice(0, dot);
  const signature = raw.slice(dot + 1);
  if (number !== orderNumber) return false;
  const expected = signOrder(orderNumber);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}
