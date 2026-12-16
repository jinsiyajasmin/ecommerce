export const PAGE_SIZE = 12;
export const LOW_STOCK = 5;
export const MAX_LINE_QUANTITY = 10;

export type ShopSort = "newest" | "price-asc" | "price-desc";
export type ShopDepartment = "" | "men" | "women";

export type ShopQuery = {
  q: string;
  category: string;
  department: ShopDepartment;
  min?: number;
  max?: number;
  sizes: string[];
  colors: string[];
  sort: ShopSort;
  page: number;
};

function one(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function parseShopQuery(sp: Record<string, string | string[] | undefined>): ShopQuery {
  const sortRaw = one(sp.sort);
  const departmentRaw = one(sp.department).toLowerCase();
  const minRaw = one(sp.min);
  const maxRaw = one(sp.max);
  const min = Number(minRaw);
  const max = Number(maxRaw);
  const page = Math.max(1, Number.parseInt(one(sp.page) || "1", 10) || 1);
  const split = (value: string) =>
    value
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .slice(0, 12);

  return {
    q: one(sp.q).trim().slice(0, 80),
    category: one(sp.category).trim().toLowerCase().slice(0, 80),
    department: departmentRaw === "men" || departmentRaw === "women" ? departmentRaw : "",
    min: minRaw && Number.isFinite(min) && min >= 0 ? min : undefined,
    max: maxRaw && Number.isFinite(max) && max >= 0 ? max : undefined,
    sizes: split(one(sp.size)),
    colors: split(one(sp.color)),
    sort: sortRaw === "price-asc" || sortRaw === "price-desc" ? sortRaw : "newest",
    page,
  };
}

export function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function isValidIndianMobile(phone: string) {
  return /^[6-9]\d{9}$/.test(normalizePhone(phone));
}

export function discountPercent(selling: number, original: number | null) {
  if (original == null || original <= selling || original <= 0) return null;
  return Math.round(((original - selling) / original) * 100);
}

export function calculateShipping(subtotal: number, fee: number, threshold: number) {
  if (subtotal <= 0) return 0;
  if (threshold > 0 && subtotal >= threshold) return 0;
  return Math.max(0, fee);
}

export function lineTotal(unitPrice: number, quantity: number) {
  return roundMoney(unitPrice * quantity);
}

export function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function formatInr(value: number) {
  const hasPaise = Math.round(value * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: hasPaise ? 2 : 0,
  }).format(value);
}

export function savingsAmount(selling: number, original: number | null, quantity: number) {
  if (original == null || original <= selling) return 0;
  return roundMoney((original - selling) * quantity);
}

export function statusLabel(status: string) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

export function deliveryMessage(status: string) {
  switch (status) {
    case "SHIPPED":
      return "Your order is on the way. Estimated delivery in 2–5 working days.";
    case "DELIVERED":
      return "This order has been delivered.";
    case "CANCELLED":
      return "This order was cancelled.";
    default:
      return "Estimated delivery in 4–7 working days.";
  }
}

export function createOrderNumber(now = new Date(), randomHex = "") {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const suffix = (randomHex || "000000").slice(0, 6).toUpperCase();
  return `AUR-${year}${month}${day}-${suffix}`;
}

export function staticSlugParams(slugs: { slug: string }[]) {
  if (slugs.length === 0) return [{ slug: "_" }];
  return slugs.map((item) => ({ slug: item.slug }));
}

export function variantSku(productSku: string, size: string, color: string, index = 0) {
  const base = [productSku, size || "OS", color || "STD"]
    .join("-")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return index > 0 ? `${base}-${index}` : base;
}
