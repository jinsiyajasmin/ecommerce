import Link from "next/link";
import { cacheLife } from "next/cache";
import type { NavLink } from "@/components/store/site-header";
import type { SettingsModel } from "@/types/catalog";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function SiteFooter({ settings, categories }: { settings: SettingsModel; categories: NavLink[] }) {
  const year = await currentYear();
  const socials = [
    ["Instagram", settings.instagramUrl],
    ["Facebook", settings.facebookUrl],
    ["Pinterest", settings.pinterestUrl],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const help = [
    ["/track-order", "Track an order"],
    ["/shipping", "Shipping"],
    ["/returns", "Returns"],
    ["/contact", "Contact"],
  ];

  return (
    <footer className="mt-20 bg-foreground text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 md:px-8 lg:grid-cols-[2fr_1fr_1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="font-display text-2xl font-bold">{settings.storeName}</p>
          <p className="mt-3 max-w-sm leading-7 text-white/80">{settings.footerAbout}</p>
          {socials.length ? (
            <ul className="mt-4 flex gap-5">
              {socials.map(([label, href]) => (
                <li key={label}><a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-4">{label}</a></li>
              ))}
            </ul>
          ) : null}
        </div>
        <div>
          <p className="font-semibold">Shop</p>
          <ul className="mt-3 space-y-2 text-white/80">
            {[...categories, { href: "/shop", label: "All pickles" }].map((link) => (
              <li key={link.href}><Link href={link.href} className="hover:underline">{link.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold">Help</p>
          <ul className="mt-3 space-y-2 text-white/80">
            {help.map(([href, label]) => (
              <li key={href}><Link href={href} className="hover:underline">{label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-4 py-5 text-sm text-white/80 md:px-8">
          <p>© {year} {settings.storeName}</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:underline">Privacy</Link>
            <Link href="/terms" className="hover:underline">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
