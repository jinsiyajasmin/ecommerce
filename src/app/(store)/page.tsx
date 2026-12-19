import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/store/product-card";
import { MediaImage } from "@/components/store/media-image";
import { getActiveCategories, getFeaturedProducts, getSettings } from "@/lib/catalog";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: { absolute: settings.storeName },
    description: settings.storeDescription,
  };
}

export default async function HomePage() {
  const [settings, categories, featured] = await Promise.all([
    getSettings(),
    getActiveCategories(),
    getFeaturedProducts(),
  ]);

  return (
    <>
      <section className="overflow-hidden bg-accent">
        <div className="mx-auto grid max-w-6xl items-center lg:grid-cols-[2fr_3fr]">
          <div className="px-4 pb-6 pt-10 md:px-8 lg:py-16">
            <h1 className="font-display text-5xl leading-[1.05] md:text-6xl">{settings.heroHeading}</h1>
            <p className="mt-4 max-w-md text-lg leading-8">{settings.heroDescription}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={settings.heroPrimaryHref} className="inline-flex h-12 items-center rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90">{settings.heroPrimaryLabel}</Link>
              <Link href={settings.heroSecondaryHref} className="inline-flex h-12 items-center rounded-lg border border-foreground px-6 font-semibold hover:bg-foreground hover:text-white">{settings.heroSecondaryLabel}</Link>
            </div>
          </div>
          <div className="relative aspect-[13/10] lg:[mask-image:linear-gradient(to_right,transparent,black_18%,black_88%,transparent)]">
            <MediaImage src={settings.heroImageUrl} alt="" priority sizes="(min-width: 1024px) 690px, 100vw" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-8">
        <h2 className="font-display text-3xl">Collections</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {categories.map((category) => (
            <Link key={category.id} href={`/categories/${category.slug}`} className="group flex items-center gap-4 sm:block">
              <div className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-xl bg-muted sm:w-full">
                <MediaImage src={category.imageUrl} alt="" sizes="(min-width: 640px) 33vw, 112px" className="transition duration-500 group-hover:scale-[1.03]" />
              </div>
              <p className="text-lg font-semibold group-hover:underline sm:mt-3">{category.name} <span aria-hidden>→</span></p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-8">
        <h2 className="font-display text-3xl">Popular pickles</h2>
        <div className="mt-6"><ProductGrid products={featured} /></div>
        <div className="mt-8 text-center">
          <Link href="/shop" className="inline-flex h-12 items-center rounded-lg bg-foreground px-8 font-semibold text-white hover:bg-foreground/90">View all</Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 md:px-8">
        <div className="grid items-center overflow-hidden rounded-xl bg-muted sm:grid-cols-2">
          <div className="p-6 md:p-10">
            <h2 className="font-display text-3xl">{settings.promoHeading}</h2>
            <p className="mt-3 max-w-md leading-7">{settings.promoDescription}</p>
            <Link href={settings.promoButtonHref} className="mt-6 inline-flex h-12 items-center rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90">{settings.promoButtonLabel}</Link>
          </div>
          <div className="relative aspect-[4/3]">
            <MediaImage src={settings.promoImageUrl} alt="" sizes="(min-width: 640px) 50vw, 100vw" />
          </div>
        </div>
      </section>
    </>
  );
}
