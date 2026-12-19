import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { title: "Cart", robots: { index: false, follow: false } };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 md:px-8">
      <CartView />
    </div>
  );
}
