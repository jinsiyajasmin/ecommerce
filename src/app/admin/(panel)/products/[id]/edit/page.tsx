import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { categoryOptions, getAdminProduct } from "@/lib/admin-queries";
import { money, optionalMoney } from "@/lib/utils";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([getAdminProduct(id), categoryOptions()]);
  if (!product) notFound();
  return (
    <div>
      <h1 className="mb-8 font-display text-4xl">Edit product</h1>
      <ProductForm
        categories={categories.map((category) => ({ id: category.id, name: category.name }))}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          shortDescription: product.shortDescription ?? "",
          description: product.description,
          details: product.details ?? "",
          shippingInfo: product.shippingInfo ?? "",
          categoryId: product.categoryId,
          sellingPrice: money(product.sellingPrice),
          originalPrice: optionalMoney(product.originalPrice),
          isFeatured: product.isFeatured,
          isNewArrival: product.isNewArrival,
          isBestseller: product.isBestseller,
          isActive: product.isActive,
          metaTitle: product.metaTitle ?? "",
          metaDescription: product.metaDescription ?? "",
          images: product.images.map((image) => ({ url: image.url, publicId: image.publicId, alt: image.alt ?? "" })),
          variants: product.variants.map((variant) => ({
            size: variant.size,
            color: variant.color,
            colorHex: variant.colorHex ?? "",
            stockQuantity: variant.stockQuantity,
          })),
        }}
      />
    </div>
  );
}
