import { SiteFooter } from "@/components/store/site-footer";
import { SiteHeader } from "@/components/store/site-header";
import { CartProvider } from "@/components/cart/cart-provider";
import { getActiveCategories, getSettings } from "@/lib/catalog";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: { default: settings.storeName, template: `%s · ${settings.storeName}` },
    description: settings.storeDescription,
    openGraph: { siteName: settings.storeName, description: settings.storeDescription },
  };
}

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getActiveCategories()]);
  const links = categories.map(({ name, slug }) => ({ href: `/categories/${slug}`, label: name }));
  return (
    <CartProvider>
      <SiteHeader settings={settings} categories={links} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} categories={links} />
    </CartProvider>
  );
}
