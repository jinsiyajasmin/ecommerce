import { CategoryManager } from "@/components/admin/category-manager";
import { listAdminCategories } from "@/lib/admin-queries";

export default async function CategoriesPage() {
  const categories = await listAdminCategories();
  return <CategoryManager categories={categories} />;
}
