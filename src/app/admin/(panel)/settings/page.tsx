import { SettingsForm } from "@/components/admin/settings-form";
import { getSettingsRow } from "@/lib/admin-queries";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { money } from "@/lib/utils";

export default async function SettingsPage() {
  const row = await getSettingsRow();
  const initial = row ? {
    storeName: row.storeName,
    storeDescription: row.storeDescription,
    logoUrl: row.logoUrl ?? "",
    logoPublicId: row.logoPublicId,
    contactEmail: row.contactEmail,
    phone: row.phone,
    address: row.address,
    announcement: row.announcement,
    announcementEnabled: row.announcementEnabled,
    heroImageUrl: row.heroImageUrl,
    heroImagePublicId: row.heroImagePublicId,
    heroHeading: row.heroHeading,
    heroDescription: row.heroDescription,
    heroPrimaryLabel: row.heroPrimaryLabel,
    heroPrimaryHref: row.heroPrimaryHref,
    heroSecondaryLabel: row.heroSecondaryLabel,
    heroSecondaryHref: row.heroSecondaryHref,
    promoImageUrl: row.promoImageUrl,
    promoImagePublicId: row.promoImagePublicId,
    promoHeading: row.promoHeading,
    promoDescription: row.promoDescription,
    promoButtonLabel: row.promoButtonLabel,
    promoButtonHref: row.promoButtonHref,
    shippingFee: money(row.shippingFee),
    freeShippingThreshold: money(row.freeShippingThreshold),
    instagramUrl: row.instagramUrl,
    facebookUrl: row.facebookUrl,
    pinterestUrl: row.pinterestUrl,
    footerAbout: row.footerAbout,
  } : { ...DEFAULT_SETTINGS, logoUrl: "", logoPublicId: null, heroImagePublicId: null, promoImagePublicId: null };
  return (
    <div>
      <h1 className="mb-8 font-display text-4xl">Store settings</h1>
      <SettingsForm initial={initial} />
    </div>
  );
}
