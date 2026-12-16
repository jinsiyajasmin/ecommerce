import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 md:px-8">
      <CheckoutForm threshold={settings.freeShippingThreshold} />
    </div>
  );
}
