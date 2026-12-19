import { ProductForm } from "@/components/admin/product-form";
import { categoryOptions } from "@/lib/admin-queries";

export default async function NewProductPage() {
  const categories = await categoryOptions();
  return (
    <div>
      <h1 className="mb-8 font-display text-4xl">New product</h1>
      <ProductForm categories={categories.map((category) => ({ id: category.id, name: category.name }))} />
    </div>
  );
}
