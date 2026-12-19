import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email or call us about an order.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:px-8">
      <h1 className="font-display text-4xl">Contact</h1>
      <p className="mt-3 leading-7 text-muted-foreground">
        Asking about an order? Have your order number ready, or <Link href="/track-order" className="text-foreground underline">track it here</Link>.
      </p>
      <dl className="mt-8 divide-y divide-border border-y border-border">
        <div className="py-4 sm:flex">
          <dt className="w-32 font-semibold">Email</dt>
          <dd><a href={`mailto:${settings.contactEmail}`} className="underline">{settings.contactEmail}</a></dd>
        </div>
        <div className="py-4 sm:flex">
          <dt className="w-32 font-semibold">Phone</dt>
          <dd><a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="underline">{settings.phone}</a></dd>
        </div>
        <div className="py-4 sm:flex">
          <dt className="w-32 shrink-0 font-semibold">Address</dt>
          <dd className="leading-7">{settings.address}</dd>
        </div>
      </dl>
    </div>
  );
}
