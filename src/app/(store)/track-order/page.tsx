import type { Metadata } from "next";
import { TrackForm } from "@/components/store/track-form";

export const metadata: Metadata = {
  title: "Track order",
  description: "Track an Aurelle cash-on-delivery order with your order number and phone number.",
  alternates: { canonical: "/track-order" },
};

export default function TrackPage() {
  return (
    <div className="px-4 py-12 md:px-8">
      <TrackForm />
    </div>
  );
}
