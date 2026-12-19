"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { MediaImage } from "@/components/store/media-image";
import { formatInr } from "@/lib/commerce";

export function CartView() {
  const { items, subtotal, updateQuantity, changeVariant, removeItem } = useCart();
  const [notice, setNotice] = useState("");
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  if (!items.length) {
    return (
      <div className="py-24 text-center">
        <h1 className="font-display text-4xl">Your cart is empty</h1>
        <p className="mt-3 text-sm text-muted-foreground">Pick a juice and it will show up here.</p>
        <Button asChild className="mt-8"><Link href="/shop">Continue shopping</Link></Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-10 font-display text-4xl">Your cart</h1>
      <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
      <div className="space-y-8">
        {items.map((item) => {
          const sizes = [...new Set(item.options.map((option) => option.size).filter(Boolean))];
          const colors = [...new Set(item.options.map((option) => option.color).filter(Boolean))];
          return (
            <article key={item.variantId} className="grid grid-cols-[96px_1fr] gap-4 border-b border-border pb-8 sm:grid-cols-[140px_1fr]">
              <Link href={`/products/${item.slug}`} className="relative aspect-square bg-muted">
                <MediaImage src={item.image} alt={item.name} sizes="140px" />
              </Link>
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link href={`/products/${item.slug}`} className="text-sm">{item.name}</Link>
                    <p className="mt-1 text-sm text-muted-foreground">{sizes.length === 1 ? `${sizes[0]} · ` : ""}{formatInr(item.unitPrice)}</p>
                  </div>
                  <p className="text-sm">{formatInr(item.unitPrice * item.quantity)}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  {sizes.length > 1 ? (
                    <label className="text-xs text-muted-foreground">
                      Pack size
                      <select className="mt-1 block h-10 border border-border bg-white px-2 text-sm text-foreground" value={item.size} onChange={(event) => {
                        const next = item.options.find((option) => option.size === event.target.value && option.color === item.color) || item.options.find((option) => option.size === event.target.value);
                        if (!next) return;
                        const result = changeVariant(item.variantId, next.id);
                        setNotice(result.ok ? "" : result.error);
                      }}>
                        {sizes.map((size) => <option key={size}>{size}</option>)}
                      </select>
                    </label>
                  ) : null}
                  {colors.length ? (
                    <label className="text-xs text-muted-foreground">
                      Colour
                      <select className="mt-1 block h-10 border border-border bg-white px-2 text-sm text-foreground" value={item.color} onChange={(event) => {
                        const next = item.options.find((option) => option.color === event.target.value && option.size === item.size) || item.options.find((option) => option.color === event.target.value);
                        if (!next) return;
                        const result = changeVariant(item.variantId, next.id);
                        setNotice(result.ok ? "" : result.error);
                      }}>
                        {colors.map((color) => <option key={color}>{color}</option>)}
                      </select>
                    </label>
                  ) : null}
                  <label className="text-xs text-muted-foreground">
                    Qty
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(event) => {
                        const result = updateQuantity(item.variantId, Number(event.target.value));
                        setNotice(result.ok ? "" : result.error);
                      }}
                      className="mt-1 block h-10 w-20 rounded-lg border border-border px-2 text-sm text-foreground"
                    />
                  </label>
                </div>
                <button type="button" className="mt-4 text-sm font-semibold underline" onClick={() => removeItem(item.variantId)}>Remove</button>
              </div>
            </article>
          );
        })}
      </div>
      <aside className="h-fit rounded-xl border border-border bg-white p-6">
        <h2 className="font-display text-3xl">Summary</h2>
        <div className="mt-6 flex justify-between text-sm"><span>{count} {count === 1 ? "item" : "items"}</span><span>{formatInr(subtotal)}</span></div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">Shipping and the final total are confirmed at checkout.</p>
        {notice ? <p className="mt-3 text-sm text-destructive">{notice}</p> : null}
        <Button asChild className="mt-6 w-full"><Link href="/checkout">Proceed to checkout</Link></Button>
        <Button asChild variant="outline" className="mt-3 w-full"><Link href="/shop">Continue shopping</Link></Button>
      </aside>
      </div>
    </div>
  );
}
