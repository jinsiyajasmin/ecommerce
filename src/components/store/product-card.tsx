"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { MediaImage } from "@/components/store/media-image";
import { MAX_LINE_QUANTITY, discountPercent, formatInr } from "@/lib/commerce";
import type { ProductCardModel } from "@/types/catalog";

export function PurchaseControls({ product, compact = false }: { product: ProductCardModel; compact?: boolean }) {
  const { addItem } = useCart();
  const sizes = useMemo(() => [...new Set(product.variants.map((variant) => variant.size).filter(Boolean))], [product.variants]);
  const colors = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const variant of product.variants) {
      if (variant.color && !map.has(variant.color)) map.set(variant.color, variant.colorHex);
    }
    return [...map.entries()].map(([name, hex]) => ({ name, hex }));
  }, [product.variants]);
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : "");
  const [color, setColor] = useState(colors.length === 1 ? colors[0].name : "");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const selected = product.variants.find((variant) => variant.size === (sizes.length ? size : "") && variant.color === (colors.length ? color : ""));
  const max = Math.min(MAX_LINE_QUANTITY, selected?.stockQuantity ?? 0);
  const discount = discountPercent(selected?.unitPrice ?? product.sellingPrice, product.originalPrice);

  function available(kind: "size" | "color", value: string) {
    return product.variants.some((variant) => {
      if (variant.stockQuantity < 1) return false;
      if (kind === "size" && variant.size !== value) return false;
      if (kind === "color" && variant.color !== value) return false;
      if (kind === "size" && color && variant.color !== color) return false;
      if (kind === "color" && size && variant.size !== size) return false;
      return true;
    });
  }

  function add() {
    if (sizes.length && !size) {
      setMessage({ type: "error", text: "Select a size." });
      return;
    }
    if (colors.length && !color) {
      setMessage({ type: "error", text: "Select a colour." });
      return;
    }
    if (!selected || selected.stockQuantity < 1) {
      setMessage({ type: "error", text: "That option is out of stock." });
      return;
    }
    const result = addItem({
      productId: product.id,
      variantId: selected.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0]?.url ?? null,
      size: selected.size,
      color: selected.color,
      colorHex: selected.colorHex,
      unitPrice: selected.unitPrice,
      originalPrice: product.originalPrice,
      quantity,
      options: product.variants.map((variant) => ({
        id: variant.id,
        size: variant.size,
        color: variant.color,
        colorHex: variant.colorHex,
        stock: variant.stockQuantity,
        unitPrice: variant.unitPrice,
      })),
    });
    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      toast.error(result.error);
      return;
    }
    setMessage({ type: "success", text: "Added to your bag." });
    toast.success("Added to your bag");
  }

  return (
    <div>
      <div className="flex items-baseline gap-3">
        <p className="text-lg">{formatInr(selected?.unitPrice ?? product.sellingPrice)}</p>
        {product.originalPrice && product.originalPrice > product.sellingPrice ? (
          <p className="text-sm text-muted-foreground line-through">{formatInr(product.originalPrice)}</p>
        ) : null}
        {discount ? <p className="text-xs uppercase tracking-[0.14em]">{discount}% off</p> : null}
      </div>
      {sizes.length ? (
        <div className="mt-6">
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Size</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((option) => (
              <button
                key={option}
                type="button"
                disabled={!available("size", option)}
                onClick={() => { setSize(option); setMessage(null); }}
                className={`h-10 min-w-10 border px-3 text-sm disabled:opacity-30 ${size === option ? "border-foreground bg-foreground text-primary-foreground" : "border-border"}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {colors.length ? (
        <div className="mt-6">
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Colour {color ? `· ${color}` : ""}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {colors.map((option) => (
              <button
                key={option.name}
                type="button"
                title={option.name}
                disabled={!available("color", option.name)}
                onClick={() => { setColor(option.name); setMessage(null); }}
                className={`h-8 w-8 rounded-full border disabled:opacity-30 ${color === option.name ? "ring-1 ring-foreground ring-offset-2" : "border-border"}`}
                style={{ background: option.hex || "#ddd" }}
              />
            ))}
          </div>
        </div>
      ) : null}
      <div className="mt-6 flex items-center gap-4">
        <div className="flex h-11 items-center border border-border">
          <button type="button" className="h-11 w-11" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">–</button>
          <span className="w-8 text-center text-sm">{quantity}</span>
          <button type="button" className="h-11 w-11" onClick={() => setQuantity((value) => Math.min(Math.max(max, 1), value + 1))} aria-label="Increase quantity">+</button>
        </div>
        <p className="text-sm text-muted-foreground">
          {selected ? (selected.stockQuantity > 0 ? (selected.stockQuantity <= 5 ? `Only ${selected.stockQuantity} left` : "In stock") : "Out of stock") : "Select options to see stock"}
        </p>
      </div>
      <Button type="button" className="mt-6 w-full" onClick={add} disabled={Boolean(selected && selected.stockQuantity < 1)}>
        Add to bag
      </Button>
      {message ? (
        <p role="status" className={`mt-3 text-sm ${message.type === "error" ? "text-destructive" : "text-foreground"}`}>{message.text}</p>
      ) : null}
      {compact ? (
        <Link href={`/products/${product.slug}`} className="mt-4 inline-block text-[11px] uppercase tracking-[0.16em] underline">
          View full details
        </Link>
      ) : null}
    </div>
  );
}

export function ProductCard({ product }: { product: ProductCardModel }) {
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  const image = hover && product.images[1] ? product.images[1] : product.images[0];
  const colors = [...new Set(product.variants.map((variant) => variant.color).filter(Boolean))];
  const discount = discountPercent(product.sellingPrice, product.originalPrice);

  return (
    <article className="group" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="relative aspect-[3/4] overflow-hidden bg-[#ebe8e2]">
        <Link href={`/products/${product.slug}`} className="absolute inset-0">
          <MediaImage src={image?.url} alt={image?.alt || product.name} sizes="(min-width: 1024px) 25vw, 50vw" className="transition duration-700 group-hover:scale-[1.03]" />
        </Link>
        <div className="absolute left-3 top-3 flex flex-col gap-1 text-[10px] uppercase tracking-[0.16em]">
          {product.isNewArrival ? <span className="bg-white px-2 py-1">New</span> : null}
          {product.isBestseller ? <span className="bg-foreground px-2 py-1 text-primary-foreground">Bestseller</span> : null}
          {discount ? <span className="bg-white px-2 py-1">{discount}% off</span> : null}
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="absolute bottom-3 left-3 right-3 hidden h-10 bg-white/95 text-[11px] uppercase tracking-[0.16em] lg:group-hover:block"
        >
          Quick view
        </button>
      </div>
      <div className="mt-4">
        <Link href={`/products/${product.slug}`} className="text-sm hover:opacity-60">{product.name}</Link>
        <p className="mt-1 flex gap-2 text-sm">
          <span>{formatInr(product.sellingPrice)}</span>
          {product.originalPrice && product.originalPrice > product.sellingPrice ? (
            <span className="text-muted-foreground line-through">{formatInr(product.originalPrice)}</span>
          ) : null}
        </p>
        {colors.length ? (
          <div className="mt-2 flex gap-1.5">
            {colors.slice(0, 5).map((name) => {
              const hex = product.variants.find((variant) => variant.color === name)?.colorHex;
              return <span key={name} title={name} className="h-2.5 w-2.5 rounded-full border border-border" style={{ background: hex || "#ccc" }} />;
            })}
          </div>
        ) : null}
        <button type="button" className="mt-3 text-[11px] uppercase tracking-[0.16em] underline lg:hidden" onClick={() => setOpen(true)}>
          Add to bag
        </button>
      </div>
      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={product.name}>
          <div className="grid max-h-[90vh] w-full max-w-3xl overflow-auto bg-white md:grid-cols-2">
            <div className="relative min-h-80">
              <MediaImage src={product.images[0]?.url} alt={product.name} sizes="400px" />
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <h2 className="font-serif text-4xl">{product.name}</h2>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close">✕</button>
              </div>
              <div className="mt-6">
                <PurchaseControls product={product} compact />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
}

export function ProductGrid({ products }: { products: ProductCardModel[] }) {
  if (!products.length) {
    return <p className="py-16 text-center text-sm text-muted-foreground">No pieces match this edit yet.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
  );
}
