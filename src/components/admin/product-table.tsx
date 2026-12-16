"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteProduct, setProductFlag } from "@/actions/products";
import { MediaImage } from "@/components/store/media-image";
import { formatInr } from "@/lib/commerce";

type Row = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  category: string;
  sellingPrice: number;
  stockQuantity: number;
  isActive: boolean;
  isFeatured: boolean;
  image: string | null;
};

export function ProductTable({ products }: { products: Row[] }) {
  const router = useRouter();

  async function toggle(id: string, value: boolean) {
    const result = await setProductFlag(id, "isActive", value);
    if (!result.ok) toast.error("Could not update the product");
    else router.refresh();
  }

  return (
    <div className="overflow-x-auto border border-border bg-white">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          <tr>
            <th className="p-3">Product</th>
            <th className="p-3">SKU</th>
            <th className="p-3">Category</th>
            <th className="p-3">Price</th>
            <th className="p-3">Stock</th>
            <th className="p-3">Status</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {products.length ? products.map((product) => (
            <tr key={product.id} className="border-t border-border">
              <td className="p-3">
                <div className="flex items-center gap-3">
                  <div className="relative h-14 w-10 bg-[#ebe8e2]"><MediaImage src={product.image} alt="" sizes="40px" /></div>
                  <div>
                    <p>{product.name}</p>
                    {product.isFeatured ? <p className="text-xs text-muted-foreground">Featured</p> : null}
                  </div>
                </div>
              </td>
              <td className="p-3">{product.sku}</td>
              <td className="p-3">{product.category}</td>
              <td className="p-3">{formatInr(product.sellingPrice)}</td>
              <td className="p-3">{product.stockQuantity}</td>
              <td className="p-3">
                <button type="button" className="underline" onClick={() => toggle(product.id, !product.isActive)}>{product.isActive ? "Active" : "Hidden"}</button>
              </td>
              <td className="p-3 text-right">
                <Link href={`/products/${product.slug}`} className="underline">View</Link>
                <Link href={`/admin/products/${product.id}/edit`} className="ml-3 underline">Edit</Link>
                <button type="button" className="ml-3 underline" onClick={async () => {
                  if (!confirm(`Delete ${product.name}?`)) return;
                  const result = await deleteProduct(product.id);
                  if (!result.ok) toast.error(result.error);
                  else { toast.success("Product deleted"); router.refresh(); }
                }}>Delete</button>
              </td>
            </tr>
          )) : (
            <tr><td className="p-8 text-center text-muted-foreground" colSpan={7}>No products yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
