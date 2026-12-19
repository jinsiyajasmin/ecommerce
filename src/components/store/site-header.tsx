"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Menu, Search, ShoppingCart, User, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import type { SettingsModel } from "@/types/catalog";

export type NavLink = { href: string; label: string };

export function SiteHeader({ settings, categories }: { settings: SettingsModel; categories: NavLink[] }) {
  const { count } = useCart();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const links: NavLink[] = [
    { href: "/", label: "Home" },
    ...categories.slice(0, 4),
    { href: "/shop", label: "All juices" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <>
      {settings.announcementEnabled ? (
        <p className="bg-foreground px-4 py-2 text-center text-sm text-white">{settings.announcement}</p>
      ) : null}
      <header className="sticky top-0 z-40 bg-primary text-primary-foreground">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 md:px-8">
          <button type="button" className="-ml-2 p-2 focus-visible:outline-white lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}>
            <Menu className="h-6 w-6" />
          </button>
          <Link href="/" className="whitespace-nowrap font-display text-2xl font-bold leading-none focus-visible:outline-white">
            {settings.storeName}
          </Link>
          <nav className="ml-8 hidden items-center gap-6 text-[15px] lg:flex" aria-label="Main">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="whitespace-nowrap underline-offset-4 hover:underline focus-visible:outline-white">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center">
            <button type="button" className="p-2 focus-visible:outline-white" aria-label="Search" onClick={() => setSearch(true)}>
              <Search className="h-5 w-5" />
            </button>
            <Link href="/account" className="hidden p-2 focus-visible:outline-white sm:block" aria-label="Account">
              <User className="h-5 w-5" />
            </Link>
            <Link href="/cart" className="relative -mr-2 p-2 focus-visible:outline-white" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}>
              <ShoppingCart className="h-5 w-5" />
              {count > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-foreground">
                  {count}
                </span>
              ) : null}
            </Link>
          </div>
        </div>
      </header>

      <Dialog.Root open={menu} onOpenChange={setMenu}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 w-[min(85%,20rem)] overflow-y-auto bg-white p-6 focus:outline-none">
            <div className="flex items-center justify-between">
              <Dialog.Title className="font-display text-2xl">Menu</Dialog.Title>
              <Dialog.Close className="p-2" aria-label="Close menu"><X className="h-5 w-5" /></Dialog.Close>
            </div>
            <nav className="mt-4 flex flex-col divide-y divide-border text-lg" aria-label="Mobile">
              {[...links, { href: "/track-order", label: "Track order" }, { href: "/account", label: "Account" }].map((link) => (
                <Link key={link.href} href={link.href} className="py-3" onClick={() => setMenu(false)}>{link.label}</Link>
              ))}
            </nav>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={search} onOpenChange={setSearch}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-24 z-50 w-[min(100%-2rem,36rem)] -translate-x-1/2 rounded-xl bg-white p-6 focus:outline-none">
            <Dialog.Title className="font-display text-2xl">Search juices</Dialog.Title>
            <form action="/shop" className="mt-4 flex gap-2">
              <input name="q" autoFocus aria-label="Search juices" placeholder="Mango, orange, beetroot" className="h-12 min-w-0 flex-1 rounded-lg border border-border px-3 outline-none focus:border-foreground" />
              <button type="submit" className="h-12 rounded-lg bg-primary px-5 font-semibold text-primary-foreground">Search</button>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
