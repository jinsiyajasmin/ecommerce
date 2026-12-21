"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { MediaImage } from "@/components/store/media-image";
import { MAX_LINE_QUANTITY, discountPercent, formatInr } from "@/lib/commerce";
import type { CartItem, ProductCardModel, VariantModel } from "@/types/catalog";

function cartLine(product: ProductCardModel, variant: VariantModel, quantity: number): CartItem {
  return {
    productId: product.id,
    variantId: variant.id,
    slug: product.slug,
    name: product.name,
    image: product.images[0]?.url ?? null,
    size: variant.size,
    color: variant.color,
    colorHex: variant.colorHex,
    unitPrice: variant.unitPrice,
    originalPrice: product.originalPrice,
    quantity,
    options: product.variants.map((option) => ({
      id: option.id,
      size: option.size,
      color: option.color,
      colorHex: option.colorHex,
      stock: option.stockQuantity,
      unitPrice: option.unitPrice,
    })),
  };
}

const byPrice = (variants: VariantModel[]) => [...variants].sort((a, b) => a.unitPrice - b.unitPrice);

export function PurchaseControls({ product }: { product: ProductCardModel }) {
  const { addItem } = useCart();
  const router = useRouter();
  const sizes = useMemo(() => [...new Set(byPrice(product.variants).map((variant) => variant.size).filter(Boolean))], [product.variants]);
  const colors = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const variant of product.variants) {
      if (variant.color && !map.has(variant.color)) map.set(variant.color, variant.colorHex);
    }
    return [...map.entries()].map(([name, hex]) => ({ name, hex }));
  }, [product.variants]);
  const [size, setSize] = useState(() => byPrice(product.variants).find((variant) => variant.stockQuantity > 0)?.size ?? sizes[0] ?? "");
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

  function add(checkout = false) {
    if (sizes.length && !size) {
      setMessage({ type: "error", text: "Select a pack size." });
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
    const result = addItem(cartLine(product, selected, quantity));
    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      toast.error(result.error);
      return;
    }
    if (checkout) {
      router.push("/checkout");
      return;
    }
    setMessage({ type: "success", text: "Added to your cart." });
    toast.success("Added to your cart");
  }

  return (
    <div>
      <div className="flex items-baseline gap-3">
        <p className="text-2xl font-semibold">{formatInr(selected?.unitPrice ?? product.sellingPrice)}</p>
        {product.originalPrice && product.originalPrice > product.sellingPrice ? (
          <p className="text-sm text-muted-foreground line-through">{formatInr(product.originalPrice)}</p>
        ) : null}
        {sizes.length === 1 ? <p className="text-muted-foreground">{sizes[0]}</p> : null}
        {discount ? <p className="text-sm">{discount}% off</p> : null}
      </div>
      {sizes.length > 1 ? (
        <div className="mt-6">
          <p className="text-sm font-semibold text-muted-foreground">Size</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((option) => (
              <button
                key={option}
                type="button"
                disabled={!available("size", option)}
                onClick={() => { setSize(option); setMessage(null); }}
                className={`h-10 min-w-10 rounded-lg border px-3 text-sm disabled:opacity-30 ${size === option ? "border-foreground bg-primary text-primary-foreground" : "border-border"}`}
              >
                {option}{colors.length ? null : ` · ${formatInr(byPrice(product.variants).find((variant) => variant.size === option)!.unitPrice)}`}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {colors.length ? (
        <div className="mt-6">
          <p className="text-sm font-semibold text-muted-foreground">Colour {color ? `· ${color}` : ""}</p>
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
        <div className="flex h-11 items-center rounded-lg border border-border">
          <button type="button" className="h-11 w-11" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">–</button>
          <span className="w-8 text-center text-sm">{quantity}</span>
          <button type="button" className="h-11 w-11" onClick={() => setQuantity((value) => Math.min(Math.max(max, 1), value + 1))} aria-label="Increase quantity">+</button>
        </div>
        <p className="text-sm text-muted-foreground">
          {selected ? (selected.stockQuantity > 0 ? (selected.stockQuantity <= 5 ? `Only ${selected.stockQuantity} left` : "In stock") : "Out of stock") : "Select options to see stock"}
        </p>
      </div>
      <div className="mt-6 grid max-w-md gap-3">
        <Button type="button" size="lg" variant="outline" onClick={() => add()} disabled={Boolean(selected && selected.stockQuantity < 1)}>Add to cart</Button>
        <Button type="button" size="lg" onClick={() => add(true)} disabled={Boolean(selected && selected.stockQuantity < 1)}>Buy it now</Button>
      </div>
      {message ? (
        <p role="status" className={`mt-3 text-sm ${message.type === "error" ? "text-destructive" : "text-foreground"}`}>{message.text}</p>
      ) : null}
    </div>
  );
}

export function ProductCard({ product }: { product: ProductCardModel }) {
  const { addItem } = useCart();
  const single = product.variants.length === 1 ? product.variants[0] : null;
  const sizes = !single && product.variants.every((variant) => variant.size && !variant.color) ? byPrice(product.variants) : [];
  const soldOut = product.variants.every((variant) => variant.stockQuantity < 1);

  function add() {
    if (!single) return;
    const result = addItem(cartLine(product, single, 1));
    if (result.ok) toast.success(`${product.name} added to your cart`);
    else toast.error(result.error);
  }

  return (
    <article className="flex h-full flex-col">
      <Link href={`/products/${product.slug}`} className="group block">
        <div className="relative aspect-square overflow-hidden">
          <MediaImage src={product.images[0]?.url} alt={product.images[0]?.alt || product.name} sizes="(min-width: 1024px) 25vw, 50vw" className="transition duration-500 group-hover:scale-[1.03]" />
        </div>
        <h3 className="mt-2 font-semibold leading-snug group-hover:underline">{product.name}</h3>
        {single?.size ? <p className="mt-0.5 text-sm text-muted-foreground">{single.size}</p> : null}
      </Link>
      {sizes.length ? (
        <ul className="mb-3 mt-1 space-y-0.5">
          {sizes.map((variant) => (
            <li key={variant.id} className="flex justify-between gap-2">
              <span className="text-muted-foreground">{variant.size}</span>
              <span className="font-semibold">{formatInr(variant.unitPrice)}</span>
            </li>
          ))}
        </ul>
      ) : (
      <p className="mb-3 mt-1 flex flex-wrap gap-x-2">
        <span className="font-semibold">{formatInr(single?.unitPrice ?? product.sellingPrice)}</span>
        {product.originalPrice && product.originalPrice > product.sellingPrice ? (
          <span className="text-muted-foreground line-through">{formatInr(product.originalPrice)}</span>
        ) : null}
      </p>
      )}
      <div className="mt-auto">
        {single || soldOut ? (
          <Button type="button" variant="outline" className="w-full" onClick={add} disabled={soldOut} aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}>
            {soldOut ? "Sold out" : "Add to cart"}
          </Button>
        ) : (
          <Button asChild variant="outline" className="w-full"><Link href={`/products/${product.slug}`}>{sizes.length ? "Choose size" : "Choose options"}</Link></Button>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({ products, columns = 4 }: { products: ProductCardModel[]; columns?: 3 | 4 }) {
  if (!products.length) {
    return <p className="py-16 text-center text-muted-foreground">No juices found. Try another search or clear the filters.</p>;
  }
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 ${columns === 4 ? "lg:grid-cols-4" : ""}`}>
      {products.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
  );
}
