import type { Metadata } from "next";
import { getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy" } };

export default async function PrivacyPage() {
  const settings = await getSettings();
  return (
    <article className="mx-auto max-w-2xl px-4 py-16 leading-7 md:px-8">
      <h1 className="font-display text-4xl">Privacy policy</h1>
      <p className="mt-6">When you place an order, {settings.storeName} stores your name, phone number, optional email, and delivery address so we can fulfil a cash-on-delivery order and let you track it.</p>
      <p className="mt-4">We do not create a public customer account, and we do not sell this information. Order lookup requires both the order number and the phone number used at checkout.</p>
      <p className="mt-4">Questions: <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>.</p>
    </article>
  );
}
