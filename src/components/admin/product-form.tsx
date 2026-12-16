"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveProduct } from "@/actions/products";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { slugify } from "@/lib/commerce";
import { productSchema, type ProductInput } from "@/lib/validators";

const SIZE_PRESETS = ["XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36"];
const COLOR_PRESETS = [
  ["Ivory", "#f3eee6"],
  ["White", "#f7f7f5"],
  ["Black", "#161616"],
  ["Charcoal", "#3a3a3a"],
  ["Navy", "#1c2938"],
  ["Sage", "#8b927b"],
  ["Camel", "#c4a574"],
  ["Burgundy", "#6e2e38"],
];

type ImageValue = { url: string; publicId: string | null; alt: string };
type ColorValue = { name: string; hex: string };

export function ProductForm({
  categories,
  initial,
}: {
  categories: { id: string; name: string }[];
  initial?: ProductInput;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initial?.slug));
  const [sku, setSku] = useState(initial?.sku ?? "");
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [details, setDetails] = useState(initial?.details ?? "");
  const [shippingInfo, setShippingInfo] = useState(initial?.shippingInfo ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0]?.id ?? "");
  const [sellingPrice, setSellingPrice] = useState(initial?.sellingPrice?.toString() ?? "");
  const [originalPrice, setOriginalPrice] = useState(initial?.originalPrice?.toString() ?? "");
  const [flags, setFlags] = useState({
    isFeatured: initial?.isFeatured ?? false,
    isNewArrival: initial?.isNewArrival ?? true,
    isBestseller: initial?.isBestseller ?? false,
    isActive: initial?.isActive ?? true,
  });
  const [metaTitle, setMetaTitle] = useState(initial?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(initial?.metaDescription ?? "");
  const [images, setImages] = useState<ImageValue[]>(initial?.images.map((image) => ({ ...image, alt: image.alt ?? "" })) ?? []);
  const [sizes, setSizes] = useState<string[]>([...new Set((initial?.variants ?? []).map((variant) => variant.size).filter(Boolean))]);
  const [colors, setColors] = useState<ColorValue[]>(() => {
    const map = new Map<string, string>();
    for (const variant of initial?.variants ?? []) {
      if (variant.color) map.set(variant.color, variant.colorHex || "#cccccc");
    }
    return [...map.entries()].map(([colorName, hex]) => ({ name: colorName, hex }));
  });
  const [stocks, setStocks] = useState<Record<string, number>>(() => {
    const next: Record<string, number> = {};
    for (const variant of initial?.variants ?? []) next[`${variant.size}||${variant.color}`] = variant.stockQuantity;
    return next;
  });
  const [customSize, setCustomSize] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const rows = useMemo(() => {
    const sizeList = sizes.length ? sizes : [""];
    const colorList = colors.length ? colors : [{ name: "", hex: "" }];
    return sizeList.flatMap((size) =>
      colorList.map((color) => ({
        size,
        color: color.name,
        colorHex: color.hex,
        stockQuantity: stocks[`${size}||${color.name}`] ?? 0,
      })),
    );
  }, [sizes, colors, stocks]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const parsed = productSchema.safeParse({
      id: initial?.id,
      name,
      slug,
      sku,
      shortDescription,
      description,
      details,
      shippingInfo,
      categoryId,
      sellingPrice: Number(sellingPrice),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      ...flags,
      metaTitle,
      metaDescription,
      images,
      variants: rows,
    });
    if (!parsed.success) {
      setPending(false);
      setError(parsed.error.issues[0]?.message ?? "Check the product details.");
      return;
    }
    const result = await saveProduct(parsed.data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      toast.error(result.error);
      return;
    }
    toast.success("Product saved");
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-5xl gap-8">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Product name">
          <Input value={name} onChange={(event) => {
            setName(event.target.value);
            if (!slugEdited) setSlug(slugify(event.target.value));
          }} />
        </Field>
        <Field label="Slug"><Input value={slug} onChange={(event) => { setSlugEdited(true); setSlug(slugify(event.target.value)); }} /></Field>
        <Field label="SKU"><Input value={sku} onChange={(event) => setSku(event.target.value.toUpperCase())} /></Field>
        <Field label="Category">
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="h-11 w-full border border-border bg-white px-3 text-sm">
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </Field>
        <Field label="Selling price"><Input value={sellingPrice} onChange={(event) => setSellingPrice(event.target.value)} inputMode="decimal" /></Field>
        <Field label="Original price" hint="Leave blank if the piece is not discounted"><Input value={originalPrice} onChange={(event) => setOriginalPrice(event.target.value)} inputMode="decimal" /></Field>
      </div>
      <Field label="Short description"><Textarea value={shortDescription} onChange={(event) => setShortDescription(event.target.value)} /></Field>
      <Field label="Full description"><Textarea className="min-h-40" value={description} onChange={(event) => setDescription(event.target.value)} /></Field>
      <Field label="Product details"><Textarea value={details} onChange={(event) => setDetails(event.target.value)} /></Field>
      <Field label="Shipping information"><Textarea value={shippingInfo} onChange={(event) => setShippingInfo(event.target.value)} /></Field>
      <div>
        <p className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Images</p>
        <p className="mb-3 text-xs text-muted-foreground">The first image is the primary image. Upload, reorder, or remove before saving.</p>
        <ImageUploader images={images} folder="products" onChange={(next) => setImages(next.map((image) => ({ ...image, alt: name })))} />
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Sizes</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {SIZE_PRESETS.map((size) => (
            <button type="button" key={size} onClick={() => setSizes((current) => current.includes(size) ? current.filter((item) => item !== size) : [...current, size])} className={`h-9 border px-3 text-sm ${sizes.includes(size) ? "border-foreground bg-foreground text-white" : "border-border bg-white"}`}>{size}</button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <Input value={customSize} onChange={(event) => setCustomSize(event.target.value)} placeholder="Custom size" />
          <Button type="button" variant="outline" onClick={() => { if (customSize.trim()) { setSizes((current) => [...new Set([...current, customSize.trim()])]); setCustomSize(""); } }}>Add</Button>
        </div>
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Colours</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {COLOR_PRESETS.map(([colorName, hex]) => (
            <button type="button" key={colorName} onClick={() => setColors((current) => current.some((color) => color.name === colorName) ? current.filter((color) => color.name !== colorName) : [...current, { name: colorName, hex }])} className={`flex items-center gap-2 border px-3 py-2 text-sm ${colors.some((color) => color.name === colorName) ? "border-foreground" : "border-border bg-white"}`}>
              <span className="h-3 w-3 rounded-full border" style={{ background: hex }} /> {colorName}
            </button>
          ))}
        </div>
        <div className="mt-4 space-y-2">
          {colors.map((color, index) => (
            <div key={`${color.name}-${index}`} className="flex gap-2">
              <Input value={color.name} onChange={(event) => setColors((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item))} />
              <input type="color" value={color.hex || "#cccccc"} onChange={(event) => setColors((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, hex: event.target.value } : item))} className="h-11 w-14 border border-border bg-white" />
              <Button type="button" variant="outline" onClick={() => setColors((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</Button>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => setColors((current) => [...current, { name: "", hex: "#cccccc" }])}>Add colour</Button>
        </div>
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Variant stock</p>
        <div className="mt-3 overflow-x-auto border border-border bg-white">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              <tr><th className="p-3">Size</th><th className="p-3">Colour</th><th className="p-3">Stock</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.size}||${row.color}`} className="border-t border-border">
                  <td className="p-3">{row.size || "One size"}</td>
                  <td className="p-3">{row.color || "—"}</td>
                  <td className="p-3">
                    <input type="number" min={0} value={row.stockQuantity} onChange={(event) => setStocks((current) => ({ ...current, [`${row.size}||${row.color}`]: Number(event.target.value) }))} className="h-10 w-24 border border-border px-2" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Meta title"><Input value={metaTitle} onChange={(event) => setMetaTitle(event.target.value)} /></Field>
        <Field label="Meta description"><Input value={metaDescription} onChange={(event) => setMetaDescription(event.target.value)} /></Field>
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        {(["isActive", "isFeatured", "isNewArrival", "isBestseller"] as const).map((flag) => (
          <label key={flag} className="flex items-center gap-2">
            <input type="checkbox" checked={flags[flag]} onChange={(event) => setFlags((current) => ({ ...current, [flag]: event.target.checked }))} />
            {flag.replace("is", "")}
          </label>
        ))}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save product"}</Button>
    </form>
  );
}
