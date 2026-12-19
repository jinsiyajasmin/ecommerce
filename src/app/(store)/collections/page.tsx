import Link from "next/link";
import type { Metadata } from "next";
import { MediaImage } from "@/components/store/media-image";
import { getActiveCategories } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Collections",
  description: "Vegetable pickles, non-vegetarian pickles, and combo packs.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const categories = await getActiveCategories();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      <h1 className="font-display text-4xl md:text-4xl">Collections</h1>
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
        {categories.map((category) => (
          <Link key={category.id} href={`/categories/${category.slug}`} className="group">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
              <MediaImage src={category.imageUrl} alt={category.name} sizes="33vw" className="transition duration-700 group-hover:scale-[1.03]" />
            </div>
            <p className="mt-3 font-semibold">{category.name}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
