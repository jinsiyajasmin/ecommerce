import type { Metadata } from "next";
import { getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Returns", alternates: { canonical: "/returns" } };

export default async function ReturnsPage() {
  const settings = await getSettings();
  return (
    <article className="mx-auto max-w-2xl px-4 py-16 leading-7 md:px-8">
      <h1 className="font-display text-4xl">Returns</h1>
      <p className="mt-6">If a bottle arrives broken, leaking, or is not what you ordered, write to {settings.contactEmail} within 48 hours of delivery with your order number and a photo.</p>
      <p className="mt-4">We will replace the bottle or refund what you paid for it. Because juice is food, we cannot take back bottles that have been opened.</p>
    </article>
  );
}
