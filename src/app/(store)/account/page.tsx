import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Account", robots: { index: false, follow: false } };

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl">Shop as a guest</h1>
      <p className="mt-4 leading-7 text-muted-foreground">Checkout does not need an account. Keep your order number in case you need to contact us about the order.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/shop" className="inline-flex h-11 items-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground">Continue shopping</Link>
        <Link href="/contact" className="inline-flex h-11 items-center rounded-lg border border-foreground px-6 text-sm font-semibold">Contact us</Link>
      </div>
    </div>
  );
}
