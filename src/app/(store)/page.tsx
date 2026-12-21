import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/store/brand-logo";
import { ProductGrid } from "@/components/store/product-card";
import { MediaImage } from "@/components/store/media-image";
import { getFeaturedProducts, getSettings } from "@/lib/catalog";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: { absolute: settings.storeName },
    description: settings.storeDescription,
  };
}

export default async function HomePage() {
  const [settings, featured] = await Promise.all([
    getSettings(),
    getFeaturedProducts(),
  ]);

  return (
    <>
      {/* The background matches the banner photo's backdrop so the picture blends in. */}
      <section className="relative overflow-hidden bg-[#f5f4f2]">
        <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-accent/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-48 right-0 h-[30rem] w-[30rem] rounded-full bg-primary/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-2 lg:grid-cols-2">
          <div className="flex flex-col items-center gap-9 px-4 pb-2 pt-12 md:px-8 lg:gap-12 lg:py-16">
            <h1 className="w-full max-w-[17rem] sm:max-w-sm lg:max-w-md">
              <span className="sr-only">{settings.storeName}</span>
              {settings.logoUrl ? (
                <span className="relative block aspect-[2/1]"><MediaImage src={settings.logoUrl} alt="" priority sizes="448px" className="object-contain" /></span>
              ) : (
                <BrandLogo className="h-auto w-full" />
              )}
            </h1>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href={settings.heroPrimaryHref} className="inline-flex h-12 items-center rounded-lg bg-primary px-7 font-semibold text-primary-foreground hover:bg-primary/90">{settings.heroPrimaryLabel}</Link>
              <Link href={settings.heroSecondaryHref} className="inline-flex h-12 items-center rounded-lg border border-foreground px-7 font-semibold hover:bg-foreground hover:text-white">{settings.heroSecondaryLabel}</Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-[7/10] w-full max-w-[440px] [mask-composite:intersect] [mask-image:linear-gradient(to_bottom,transparent,black_5%,black_88%,transparent),linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
            <MediaImage src={settings.heroImageUrl} alt="" priority sizes="(min-width: 440px) 440px, 100vw" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-8">
        <h2 className="font-display text-3xl">Popular juices</h2>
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
