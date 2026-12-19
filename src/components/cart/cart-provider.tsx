"use client";

import { useSyncExternalStore } from "react";
import { MAX_LINE_QUANTITY } from "@/lib/commerce";
import type { CartItem } from "@/types/catalog";

const KEY = "aurelle-pickles-cart-v1";
const EVENT = "aurelle-cart";

function subscribe(onStoreChange: () => void) {
  window.addEventListener(EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getSnapshot() {
  return localStorage.getItem(KEY) ?? "[]";
}

function getServerSnapshot() {
  return "[]";
}

function parseCart(raw: string): CartItem[] {
  try {
    const value = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(value)) return [];
    return value.filter((item) => item && item.variantId && item.productId && item.quantity > 0);
  } catch {
    return [];
  }
}

function commit(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT));
}

export type CartNotice = { ok: true } | { ok: false; error: string };

export function useCart() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items = parseCart(raw);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  function addItem(item: CartItem): CartNotice {
    const current = parseCart(getSnapshot());
    const existing = current.find((line) => line.variantId === item.variantId);
    const nextQuantity = (existing?.quantity ?? 0) + item.quantity;
    const stock = item.options.find((option) => option.id === item.variantId)?.stock ?? 0;
    if (stock < 1) return { ok: false, error: "That option is out of stock." };
    if (nextQuantity > stock || nextQuantity > MAX_LINE_QUANTITY) {
      return { ok: false, error: `Only ${Math.min(stock, MAX_LINE_QUANTITY)} available for this option.` };
    }
    const next = existing
      ? current.map((line) => (line.variantId === item.variantId ? { ...line, quantity: nextQuantity, options: item.options, unitPrice: item.unitPrice } : line))
      : [...current, item];
    commit(next);
    return { ok: true };
  }

  function updateQuantity(variantId: string, quantity: number): CartNotice {
    const current = parseCart(getSnapshot());
    const line = current.find((item) => item.variantId === variantId);
    if (!line) return { ok: false, error: "That item is no longer in your cart." };
    const stock = line.options.find((option) => option.id === variantId)?.stock ?? line.quantity;
    if (quantity < 1) {
      commit(current.filter((item) => item.variantId !== variantId));
      return { ok: true };
    }
    if (quantity > stock || quantity > MAX_LINE_QUANTITY) {
      return { ok: false, error: `Only ${Math.min(stock, MAX_LINE_QUANTITY)} available.` };
    }
    commit(current.map((item) => (item.variantId === variantId ? { ...item, quantity } : item)));
    return { ok: true };
  }

  function changeVariant(fromId: string, toId: string): CartNotice {
    const current = parseCart(getSnapshot());
    const line = current.find((item) => item.variantId === fromId);
    const option = line?.options.find((item) => item.id === toId);
    if (!line || !option) return { ok: false, error: "That option is not available." };
    if (option.stock < 1) return { ok: false, error: "That option is out of stock." };
    const quantity = Math.min(line.quantity, option.stock, MAX_LINE_QUANTITY);
    const without = current.filter((item) => item.variantId !== fromId && item.variantId !== toId);
    const existing = current.find((item) => item.variantId === toId && item.variantId !== fromId);
    const mergedQuantity = Math.min((existing?.quantity ?? 0) + quantity, option.stock, MAX_LINE_QUANTITY);
    without.push({
      ...line,
      variantId: option.id,
      size: option.size,
      color: option.color,
      colorHex: option.colorHex,
      unitPrice: option.unitPrice,
      quantity: mergedQuantity,
    });
    commit(without);
    return { ok: true };
  }

  function removeItem(variantId: string) {
    commit(parseCart(getSnapshot()).filter((item) => item.variantId !== variantId));
  }

  function clear() {
    commit([]);
  }

  return { items, count, subtotal, addItem, updateQuantity, changeVariant, removeItem, clear };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  return children;
}
