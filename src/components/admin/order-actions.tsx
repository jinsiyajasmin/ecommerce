"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateOrderStatus, updatePaymentStatus } from "@/actions/orders";
import type { OrderStatus, PaymentStatus } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";

const statuses: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

export function OrderActions({ id, status, paymentStatus }: { id: string; status: OrderStatus; paymentStatus: PaymentStatus }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function changeStatus(next: OrderStatus) {
    if (next === "CANCELLED" && !confirm("Cancel this order and return the items to stock?")) return;
    setPending(true);
    const result = await updateOrderStatus(id, next);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      toast.error(result.error);
      return;
    }
    setError("");
    toast.success("Order updated");
    router.refresh();
  }

  async function changePayment(next: PaymentStatus) {
    setPending(true);
    const result = await updatePaymentStatus(id, next);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(next === "COLLECTED" ? "Payment marked collected" : "Payment marked pending");
    router.refresh();
  }

  return (
    <div className="space-y-4 border border-border bg-white p-5">
      <p className="text-sm text-muted-foreground">Delivered does not collect cash. Confirm COD collection separately.</p>
      <label className="block text-sm">
        Order status
        <select className="mt-2 h-11 w-full border border-border px-3" value={status} disabled={pending} onChange={(event) => changeStatus(event.target.value as OrderStatus)}>
          {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      <div className="flex gap-2">
        <Button type="button" variant={paymentStatus === "PENDING" ? "default" : "outline"} disabled={pending} onClick={() => changePayment("PENDING")}>COD pending</Button>
        <Button type="button" variant={paymentStatus === "COLLECTED" ? "default" : "outline"} disabled={pending} onClick={() => changePayment("COLLECTED")}>COD collected</Button>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
