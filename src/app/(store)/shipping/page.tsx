import type { Metadata } from "next";
import { getSettings } from "@/lib/catalog";
import { formatInr } from "@/lib/commerce";

export const metadata: Metadata = { title: "Shipping", alternates: { canonical: "/shipping" } };

export default async function ShippingPage() {
  const settings = await getSettings();
  return (
    <article className="mx-auto max-w-2xl px-4 py-16 leading-7 md:px-8">
      <h1 className="font-display text-4xl">Shipping</h1>
      <p className="mt-6">We deliver across India. Orders usually arrive in 4–7 working days after they are confirmed.</p>
      <p className="mt-4">Shipping is {formatInr(settings.shippingFee)}, and free on orders of {formatInr(settings.freeShippingThreshold)} or more. You pay the courier in cash when the parcel is delivered.</p>
    </article>
  );
}
