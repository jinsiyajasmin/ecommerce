import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getSettings } from "@/lib/catalog";
import { hasDatabase } from "@/lib/database-url";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  if (!hasDatabase()) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl">Ordering is not open yet</h1>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">You can look through the juices for now. Please check back soon to place an order.</p>
        <Link href="/shop" className="mt-8 inline-flex h-11 items-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground">Back to the juices</Link>
      </div>
    );
  }
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 md:px-8">
      <CheckoutForm threshold={settings.freeShippingThreshold} />
    </div>
  );
}
