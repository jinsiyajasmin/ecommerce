"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/actions/auth";
import { Menu } from "lucide-react";
import { useState } from "react";

const links = [
  ["/admin", "Overview"],
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/orders", "Orders"],
  ["/admin/customers", "Customers"],
  ["/admin/settings", "Settings"],
];

export function AdminShell({ admin, children }: { admin: { name: string; email: string }; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <nav className="flex flex-col gap-1 text-sm">
      {links.map(([href, label]) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link key={href} href={href} onClick={() => setOpen(false)} className={`px-3 py-2 ${active ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
            {label}
          </Link>
        );
      })}
      <Link href="/" className="px-3 py-2 hover:bg-muted">View store</Link>
      <form action={logout}>
        <button className="w-full px-3 py-2 text-left hover:bg-muted">Log out</button>
      </form>
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f3f2ef] lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden border-r border-border bg-white p-6 lg:block">
        <Link href="/admin" className="font-display text-3xl">Just Juices</Link>
        <p className="mt-1 text-xs text-muted-foreground">{admin.name}</p>
        <div className="mt-8">{nav}</div>
      </aside>
      <div>
        <div className="flex h-14 items-center justify-between border-b border-border bg-white px-4 lg:px-8">
          <button className="lg:hidden" aria-label="Open dashboard menu" onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>
          <p className="text-sm text-muted-foreground">{admin.email}</p>
        </div>
        <div className="px-4 py-8 lg:px-8">{children}</div>
      </div>
      {open ? (
        <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="h-full w-72 bg-white p-6" onClick={(event) => event.stopPropagation()}>{nav}</div>
        </div>
      ) : null}
    </div>
  );
}
