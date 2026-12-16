import type { Metadata } from "next";
import { getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Returns", alternates: { canonical: "/returns" } };

export default async function ReturnsPage() {
  const settings = await getSettings();
  return (
    <article className="mx-auto max-w-2xl px-4 py-16 leading-7 md:px-8">
      <h1 className="font-serif text-5xl">Returns</h1>
      <p className="mt-6">Unworn pieces with tags attached can be returned within 7 days of delivery. Write to {settings.contactEmail} with your order number and we will arrange a pickup where available.</p>
      <p className="mt-4">Cash collected on delivery is refunded after the return is inspected. Pieces that have been worn, washed, or altered cannot be returned.</p>
    </article>
  );
}
