import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/store/product-card";
import { MediaImage } from "@/components/store/media-image";
import { getActiveCategories, getFeaturedProducts, getNewestProducts, getSettings } from "@/lib/catalog";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: { absolute: settings.storeName },
    description: settings.storeDescription,
  };
}

export default async function HomePage() {
  const [settings, categories, featured, newest] = await Promise.all([
    getSettings(),
    getActiveCategories(),
    getFeaturedProducts(),
    getNewestProducts(),
  ]);

  return (
    <>
      <section className="mx-auto grid max-w-[1520px] gap-8 px-4 py-8 md:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:py-12">
        <div className="relative aspect-[4/5] bg-[#ebe8e2] sm:aspect-[16/10] lg:aspect-[4/5]">
          <MediaImage src={settings.heroImageUrl} alt="" priority sizes="(min-width: 1024px) 60vw, 100vw" />
        </div>
        <div className="lg:pb-8">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{settings.storeName}</p>
          <h1 className="mt-4 font-serif text-5xl leading-none md:text-7xl">{settings.heroHeading}</h1>
          <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">{settings.heroDescription}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={settings.heroPrimaryHref} className="inline-flex h-12 items-center bg-foreground px-7 text-[11px] uppercase tracking-[0.16em] text-primary-foreground">{settings.heroPrimaryLabel}</Link>
            <Link href={settings.heroSecondaryHref} className="inline-flex h-12 items-center border border-foreground px-7 text-[11px] uppercase tracking-[0.16em]">{settings.heroSecondaryLabel}</Link>
          </div>
          <p className="mt-8 text-xs uppercase tracking-[0.16em] text-muted-foreground">Free delivery over ₹{settings.freeShippingThreshold.toLocaleString("en-IN")} · Cash on delivery · Easy returns</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1520px] px-4 py-12 md:px-8">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-serif text-4xl md:text-5xl">Categories</h2>
          <Link href="/collections" className="text-[11px] uppercase tracking-[0.16em] underline">View all</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {categories.map((category) => (
            <Link key={category.id} href={`/categories/${category.slug}`} className="group">
              <div className="relative aspect-[3/4] overflow-hidden bg-[#ebe8e2]">
                <MediaImage src={category.imageUrl} alt={category.name} sizes="(min-width: 768px) 33vw, 50vw" className="transition duration-700 group-hover:scale-[1.03]" />
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span>{category.name}</span>
                <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Shop now</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1520px] px-4 py-12 md:px-8">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-serif text-4xl md:text-5xl">Featured</h2>
          <Link href="/shop" className="text-[11px] uppercase tracking-[0.16em] underline">Shop all</Link>
        </div>
        <ProductGrid products={featured} />
      </section>

      <section className="mx-auto max-w-[1520px] px-4 py-12 md:px-8">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-serif text-4xl md:text-5xl">New arrivals</h2>
          <Link href="/shop?sort=newest" className="text-[11px] uppercase tracking-[0.16em] underline">See the latest</Link>
        </div>
        <ProductGrid products={newest} />
      </section>

      <section className="mx-auto grid max-w-[1520px] items-center gap-8 px-4 py-16 md:px-8 lg:grid-cols-2">
        <div className="relative aspect-[4/5] bg-[#ebe8e2]">
          <MediaImage src={settings.promoImageUrl} alt="" sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
        <div className="lg:px-10">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Editorial</p>
          <h2 className="mt-4 font-serif text-5xl md:text-6xl">{settings.promoHeading}</h2>
          <p className="mt-5 max-w-md leading-7 text-muted-foreground">{settings.promoDescription}</p>
          <Link href={settings.promoButtonHref} className="mt-8 inline-flex h-12 items-center bg-foreground px-7 text-[11px] uppercase tracking-[0.16em] text-primary-foreground">{settings.promoButtonLabel}</Link>
        </div>
      </section>
    </>
  );
}
