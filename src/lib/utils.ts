import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function cleanText(value: string) {
  return value.replace(/<[^>]*>/g, "").replace(/\u0000/g, "").trim();
}

export function safeHref(href: string, fallback: string) {
  const value = href.trim();
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
    return value;
  }
  return fallback;
}

export function isAllowedImageUrl(url: string) {
  if (!url || url.includes("..") || url.includes("\\") || url.includes("\0")) return false;
  if (url.startsWith("/uploads/") || url.startsWith("/juices/") || url.startsWith("/pickles/") || url.startsWith("/api/media/")) return true;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "images.unsplash.com" || parsed.hostname === "res.cloudinary.com")
    );
  } catch {
    return false;
  }
}

export function money(value: { toString(): string } | number | string | null | undefined) {
  if (value == null || value === "") return 0;
  const amount = typeof value === "number" ? value : Number(value.toString());
  return Number.isFinite(amount) ? amount : 0;
}

export function optionalMoney(value: { toString(): string } | number | string | null | undefined) {
  if (value == null || value === "") return null;
  return money(value);
}
