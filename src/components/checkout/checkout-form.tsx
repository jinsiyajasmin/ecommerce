"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { placeOrder, quoteCart } from "@/actions/checkout";
import { useCart } from "@/components/cart/cart-provider";
import { MediaImage } from "@/components/store/media-image";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { formatInr } from "@/lib/commerce";
import { checkoutSchema, type CheckoutInput } from "@/lib/validators";

const formSchema = checkoutSchema.omit({ items: true });

export function CheckoutForm({ threshold }: { threshold: number }) {
  const { items, clear } = useCart();
  const router = useRouter();
  const [quote, setQuote] = useState<Awaited<ReturnType<typeof quoteCart>> | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      house: "",
      street: "",
      city: "",
      state: "",
      pinCode: "",
      instructions: "",
    },
  });

  const serialized = JSON.stringify(
    items.map((item) => ({ productId: item.productId, variantId: item.variantId, quantity: item.quantity })),
  );

  useEffect(() => {
    const lines = JSON.parse(serialized) as { productId: string; variantId: string; quantity: number }[];
    if (!lines.length) return;
    let cancelled = false;
    quoteCart(lines).then((result) => {
      if (!cancelled) setQuote(result);
    });
    return () => {
      cancelled = true;
    };
  }, [serialized]);

  if (!items.length) {
    return (
      <div className="py-20 text-center">
        <h1 className="font-display text-4xl">Nothing to checkout</h1>
        <Button asChild className="mt-8"><a href="/shop">Continue shopping</a></Button>
      </div>
    );
  }

  async function onSubmit(values: Omit<CheckoutInput, "items">) {
    setPending(true);
    setError("");
    const result = await placeOrder({
      ...values,
      items: items.map((item) => ({ productId: item.productId, variantId: item.variantId, quantity: item.quantity })),
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    clear();
    router.push(`/order-confirmation/${result.orderNumber}`);
  }

  const summary = quote && quote.ok ? quote : null;
  const displayLines = summary
    ? summary.lines.map((line) => ({
        key: line.variantId,
        name: line.name,
        image: line.image,
        detail: [line.size, line.color].filter(Boolean).join(" / "),
        quantity: line.quantity,
        amount: line.lineTotal,
      }))
    : items.map((line) => ({
        key: line.variantId,
        name: line.name,
        image: line.image,
        detail: [line.size, line.color].filter(Boolean).join(" / "),
        quantity: line.quantity,
        amount: line.unitPrice * line.quantity,
      }));

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-12 lg:grid-cols-[1fr_360px]">
      <div className="space-y-5">
        <h1 className="font-display text-4xl">Checkout</h1>
        <p className="text-sm text-muted-foreground">Cash on delivery only. Pay when the order arrives.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" error={form.formState.errors.fullName?.message}><Input {...form.register("fullName")} /></Field>
          <Field label="Phone number" error={form.formState.errors.phone?.message}><Input {...form.register("phone")} inputMode="tel" /></Field>
          <Field label="Email" hint="Optional" error={form.formState.errors.email?.message}><Input {...form.register("email")} /></Field>
          <Field label="House / building" error={form.formState.errors.house?.message}><Input {...form.register("house")} /></Field>
          <Field label="Street address" error={form.formState.errors.street?.message}><Input {...form.register("street")} /></Field>
          <Field label="City" error={form.formState.errors.city?.message}><Input {...form.register("city")} /></Field>
          <Field label="State" error={form.formState.errors.state?.message}><Input {...form.register("state")} /></Field>
          <Field label="PIN code" error={form.formState.errors.pinCode?.message}><Input {...form.register("pinCode")} inputMode="numeric" /></Field>
        </div>
        <Field label="Delivery instructions" hint="Optional" error={form.formState.errors.instructions?.message}>
          <Textarea {...form.register("instructions")} />
        </Field>
        <div className="rounded-lg border border-foreground p-4">
          <label className="flex gap-3 text-sm">
            <input type="radio" checked readOnly name="payment" />
            <span>
              <span className="block">Cash on Delivery</span>
              <span className="text-muted-foreground">Pay with cash when your order is delivered.</span>
            </span>
          </label>
        </div>
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        {quote && !quote.ok ? <p role="alert" className="text-sm text-destructive">{quote.error}</p> : null}
        <Button type="submit" disabled={pending || Boolean(quote && !quote.ok)}>{pending ? "Placing order…" : "Place order"}</Button>
      </div>
      <aside className="h-fit rounded-xl border border-border bg-white p-6">
        <h2 className="font-display text-3xl">Order summary</h2>
        <ul className="mt-6 space-y-4">
          {displayLines.map((line) => (
            <li key={line.key} className="flex gap-3 text-sm">
              <div className="relative h-20 w-20 bg-muted">
                <MediaImage src={line.image} alt={line.name} sizes="64px" />
              </div>
              <div className="flex-1">
                <p>{line.name}</p>
                <p className="text-muted-foreground">{line.detail || "Standard pack"} · {line.quantity}</p>
              </div>
              <p>{formatInr(line.amount)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatInr(summary?.subtotal ?? items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0))}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{summary ? (summary.shippingFee === 0 ? "Free" : formatInr(summary.shippingFee)) : "Calculated at order"}</dd></div>
          {summary && summary.savings > 0 ? <div className="flex justify-between"><dt>Savings</dt><dd>{formatInr(summary.savings)}</dd></div> : null}
          <div className="flex justify-between text-base"><dt>Total</dt><dd>{formatInr(summary?.total ?? 0)}</dd></div>
        </dl>
        <p className="mt-4 text-xs leading-5 text-muted-foreground">Free delivery on orders above {formatInr(threshold)}. Prices are confirmed on our server before the order is saved.</p>
      </aside>
    </form>
  );
}
