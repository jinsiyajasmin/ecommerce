"use server";

import { touchStore } from "@/lib/cache-tags";
import { prisma } from "@/lib/db";
import { removeStoredImage } from "@/lib/storage";
import { cleanText } from "@/lib/utils";
import { settingsSchema } from "@/lib/validators";
import { guardAction } from "@/actions/auth";

function externalUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

export async function saveSettings(input: unknown) {
  await guardAction();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the store settings." };
  const data = parsed.data;
  const previous = await prisma.storeSettings.findUnique({ where: { id: "default" } });
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      storeName: cleanText(data.storeName),
      storeDescription: cleanText(data.storeDescription),
      logoUrl: data.logoUrl || null,
      logoPublicId: data.logoPublicId || null,
      contactEmail: data.contactEmail.toLowerCase(),
      phone: cleanText(data.phone),
      address: cleanText(data.address),
      announcement: cleanText(data.announcement),
      announcementEnabled: data.announcementEnabled,
      heroImageUrl: data.heroImageUrl,
      heroImagePublicId: data.heroImagePublicId || null,
      heroHeading: cleanText(data.heroHeading),
      heroDescription: cleanText(data.heroDescription),
      heroPrimaryLabel: cleanText(data.heroPrimaryLabel),
      heroPrimaryHref: data.heroPrimaryHref,
      heroSecondaryLabel: cleanText(data.heroSecondaryLabel),
      heroSecondaryHref: data.heroSecondaryHref,
      promoImageUrl: data.promoImageUrl,
      promoImagePublicId: data.promoImagePublicId || null,
      promoHeading: cleanText(data.promoHeading),
      promoDescription: cleanText(data.promoDescription),
      promoButtonLabel: cleanText(data.promoButtonLabel),
      promoButtonHref: data.promoButtonHref,
      shippingFee: data.shippingFee,
      freeShippingThreshold: data.freeShippingThreshold,
      instagramUrl: externalUrl(data.instagramUrl),
      facebookUrl: externalUrl(data.facebookUrl),
      pinterestUrl: externalUrl(data.pinterestUrl),
      footerAbout: cleanText(data.footerAbout),
    },
    update: {
      storeName: cleanText(data.storeName),
      storeDescription: cleanText(data.storeDescription),
      logoUrl: data.logoUrl || null,
      logoPublicId: data.logoPublicId || null,
      contactEmail: data.contactEmail.toLowerCase(),
      phone: cleanText(data.phone),
      address: cleanText(data.address),
      announcement: cleanText(data.announcement),
      announcementEnabled: data.announcementEnabled,
      heroImageUrl: data.heroImageUrl,
      heroImagePublicId: data.heroImagePublicId || null,
      heroHeading: cleanText(data.heroHeading),
      heroDescription: cleanText(data.heroDescription),
      heroPrimaryLabel: cleanText(data.heroPrimaryLabel),
      heroPrimaryHref: data.heroPrimaryHref,
      heroSecondaryLabel: cleanText(data.heroSecondaryLabel),
      heroSecondaryHref: data.heroSecondaryHref,
      promoImageUrl: data.promoImageUrl,
      promoImagePublicId: data.promoImagePublicId || null,
      promoHeading: cleanText(data.promoHeading),
      promoDescription: cleanText(data.promoDescription),
      promoButtonLabel: cleanText(data.promoButtonLabel),
      promoButtonHref: data.promoButtonHref,
      shippingFee: data.shippingFee,
      freeShippingThreshold: data.freeShippingThreshold,
      instagramUrl: externalUrl(data.instagramUrl),
      facebookUrl: externalUrl(data.facebookUrl),
      pinterestUrl: externalUrl(data.pinterestUrl),
      footerAbout: cleanText(data.footerAbout),
    },
  });
  const stale = [previous?.logoPublicId, previous?.heroImagePublicId, previous?.promoImagePublicId].filter(
    (id): id is string => Boolean(id) && id !== data.logoPublicId && id !== data.heroImagePublicId && id !== data.promoImagePublicId,
  );
  await Promise.all(stale.map((id) => removeStoredImage(id).catch(() => undefined)));
  touchStore();
  return { ok: true as const };
}
