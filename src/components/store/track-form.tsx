"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { trackOrder } from "@/actions/track";
import { OrderDetails, type PublicOrder } from "@/components/store/order-details";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export function TrackForm() {
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const form = useForm({ defaultValues: { orderNumber: "", phone: "" } });

  async function onSubmit(values: { orderNumber: string; phone: string }) {
    setPending(true);
    setError("");
    const result = await trackOrder(values);
    setPending(false);
    if (!result.ok) {
      setOrder(null);
      setError(result.error);
      return;
    }
    setOrder({
      ...result.order,
      paymentStatus: result.order.paymentStatus.toUpperCase(),
      status: result.order.status,
    });
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-4xl">Track your order</h1>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">Use the order number from your confirmation and the phone number you checked out with. No account needed.</p>
      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 grid max-w-xl items-end gap-4 sm:grid-cols-2">
        <Field label="Order number"><Input {...form.register("orderNumber")} placeholder="AUR-20261216-AB12CD" /></Field>
        <Field label="Phone number"><Input {...form.register("phone")} inputMode="tel" /></Field>
        <Button type="submit" disabled={pending}>{pending ? "Looking up…" : "Track order"}</Button>
      </form>
      {error ? <p role="alert" className="mt-4 text-sm text-destructive">{error}</p> : null}
      {order ? <div className="mt-12"><OrderDetails order={order} /></div> : null}
    </div>
  );
}
