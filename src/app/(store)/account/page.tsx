import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Account", robots: { index: false, follow: false } };

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="font-serif text-5xl">Shop as a guest</h1>
      <p className="mt-4 leading-7 text-muted-foreground">Aurelle checkout does not need an account. Keep your order number and the phone number you used, and you can follow the order whenever you like.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/track-order" className="inline-flex h-11 items-center bg-foreground px-6 text-[11px] uppercase tracking-[0.16em] text-primary-foreground">Track an order</Link>
        <Link href="/shop" className="inline-flex h-11 items-center border border-foreground px-6 text-[11px] uppercase tracking-[0.16em]">Continue shopping</Link>
      </div>
    </div>
  );
}
