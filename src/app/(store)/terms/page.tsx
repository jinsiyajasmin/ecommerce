import type { Metadata } from "next";
import { getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" } };

export default async function TermsPage() {
  const settings = await getSettings();
  return (
    <article className="mx-auto max-w-2xl px-4 py-16 leading-7 md:px-8">
      <h1 className="font-display text-4xl">Terms and conditions</h1>
      <p className="mt-6">Orders placed on {settings.storeName} are offers to buy the products in your cart. We confirm an order by moving it from pending to confirmed. Prices, stock, and shipping are calculated on our server at the moment you place the order.</p>
      <p className="mt-4">Payment is cash on delivery. The amount due is the order total shown on your confirmation. Title in the goods passes when they are delivered and payment is collected.</p>
      <p className="mt-4">We may cancel an order if a product is no longer available. If we do, stock is returned and you will not be charged.</p>
    </article>
  );
}
