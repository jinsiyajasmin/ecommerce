import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getCurrentAdmin } from "@/lib/auth";

async function LoginScreen() {
  const admin = await getCurrentAdmin();
  if (admin) redirect("/admin");
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <p className="font-display text-4xl">Aurelle Pickles</p>
        <p className="max-w-sm font-display text-4xl leading-tight">The studio, for the people who run the store.</p>
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-4xl">Admin</h1>
          <p className="mt-3 text-sm text-muted-foreground">Sign in to manage products, orders, and the storefront.</p>
          <div className="mt-8"><LoginForm /></div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center">Loading…</div>}>
      <LoginScreen />
    </Suspense>
  );
}
