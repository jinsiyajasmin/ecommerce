import Link from "next/link";
import type { Metadata } from "next";
import { MediaImage } from "@/components/store/media-image";
import { getActiveCategories } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Collections",
  description: "Browse Aurelle collections, from shirts and dresses to everyday tailoring.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const categories = await getActiveCategories();
  return (
    <div className="mx-auto max-w-[1520px] px-4 py-12 md:px-8">
      <h1 className="font-serif text-5xl md:text-6xl">Collections</h1>
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
        {categories.map((category) => (
          <Link key={category.id} href={`/categories/${category.slug}`} className="group">
            <div className="relative aspect-[3/4] overflow-hidden bg-[#ebe8e2]">
              <MediaImage src={category.imageUrl} alt={category.name} sizes="33vw" className="transition duration-700 group-hover:scale-[1.03]" />
            </div>
            <p className="mt-3 text-sm">{category.name}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
