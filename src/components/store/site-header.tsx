"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import type { SettingsModel } from "@/types/catalog";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/shop?department=men", label: "Men" },
  { href: "/shop?department=women", label: "Women" },
  { href: "/collections", label: "Collections" },
];

export function SiteHeader({ settings }: { settings: SettingsModel }) {
  const { count } = useCart();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      {settings.announcementEnabled ? (
        <div className="bg-foreground px-4 py-2 text-center text-[11px] uppercase tracking-[0.18em] text-primary-foreground">
          {settings.announcement}
        </div>
      ) : null}
      <div className="mx-auto grid h-16 max-w-[1520px] grid-cols-[auto_1fr_auto] items-center gap-4 px-4 md:px-8">
        <button className="lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}>
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/" className="font-serif text-[2rem] leading-none tracking-wide lg:col-start-1">
          {settings.storeName}
        </Link>
        <nav className="hidden items-center justify-center gap-7 text-[11px] uppercase tracking-[0.18em] lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:opacity-60">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-1">
          <button className="p-2" aria-label="Search" onClick={() => setSearch(true)}>
            <Search className="h-5 w-5" />
          </button>
          <Link href="/account" className="p-2" aria-label="Account">
            <User className="h-5 w-5" />
          </Link>
          <Link href="/cart" className="relative p-2" aria-label={`Shopping bag, ${count} items`}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 ? (
              <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center bg-foreground px-1 text-[10px] text-primary-foreground">
                {count}
              </span>
            ) : null}
          </Link>
        </div>
      </div>

      <Dialog.Root open={menu} onOpenChange={setMenu}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-[min(100%,22rem)] bg-background p-6 focus:outline-none">
            <div className="flex items-center justify-between">
              <Dialog.Title className="font-serif text-3xl">{settings.storeName}</Dialog.Title>
              <Dialog.Close aria-label="Close menu"><X className="h-5 w-5" /></Dialog.Close>
            </div>
            <nav className="mt-10 flex flex-col gap-5 text-sm uppercase tracking-[0.18em]">
              {links.map((link) => (
                <Link key={link.href} href={link.href} onClick={() => setMenu(false)}>
                  {link.label}
                </Link>
              ))}
              <Link href="/track-order" onClick={() => setMenu(false)}>Track order</Link>
            </nav>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={search} onOpenChange={setSearch}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <Dialog.Content className="fixed left-1/2 top-24 z-50 w-[min(100%-2rem,40rem)] -translate-x-1/2 border border-border bg-white p-6 focus:outline-none">
            <Dialog.Title className="font-serif text-3xl">Search</Dialog.Title>
            <form action="/shop" className="mt-6 flex gap-2">
              <input name="q" autoFocus placeholder="Shirts, dresses, linen" className="h-12 flex-1 border border-border px-3 outline-none focus:border-foreground" />
              <button className="h-12 bg-foreground px-5 text-[11px] uppercase tracking-[0.16em] text-primary-foreground">Search</button>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </header>
  );
}
