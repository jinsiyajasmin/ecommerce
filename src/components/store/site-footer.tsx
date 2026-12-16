import Link from "next/link";
import { cacheLife } from "next/cache";
import type { SettingsModel } from "@/types/catalog";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function SiteFooter({ settings }: { settings: SettingsModel }) {
  const year = await currentYear();
  const socials = [
    ["Instagram", settings.instagramUrl],
    ["Facebook", settings.facebookUrl],
    ["Pinterest", settings.pinterestUrl],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <footer className="mt-20 border-t border-border bg-white">
      <div className="mx-auto grid max-w-[1520px] gap-10 px-4 py-16 md:grid-cols-4 md:px-8">
        <div>
          <p className="font-serif text-4xl">{settings.storeName}</p>
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">{settings.footerAbout}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em]">Shop</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/shop">All products</Link></li>
            <li><Link href="/shop?sort=newest">New arrivals</Link></li>
            <li><Link href="/collections">Collections</Link></li>
            <li><Link href="/shop?department=men">Men</Link></li>
            <li><Link href="/shop?department=women">Women</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em]">Support</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/track-order">Track an order</Link></li>
            <li><Link href="/account">Account</Link></li>
            <li><Link href="/shipping">Shipping</Link></li>
            <li><Link href="/returns">Returns</Link></li>
            <li><a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></li>
            <li>{settings.phone}</li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em]">Visit</p>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{settings.address}</p>
          {socials.length ? (
            <ul className="mt-4 space-y-2 text-sm">
              {socials.map(([label, href]) => (
                <li key={label}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1520px] flex-col gap-3 px-4 py-5 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between md:px-8">
          <p>© {year} {settings.storeName}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/returns">Returns</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
