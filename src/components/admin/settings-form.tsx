"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveSettings } from "@/actions/settings";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { settingsSchema } from "@/lib/validators";

type SettingsFormValues = {
  storeName: string;
  storeDescription: string;
  logoUrl: string;
  logoPublicId: string | null;
  contactEmail: string;
  phone: string;
  address: string;
  announcement: string;
  announcementEnabled: boolean;
  heroImageUrl: string;
  heroImagePublicId: string | null;
  heroHeading: string;
  heroDescription: string;
  heroPrimaryLabel: string;
  heroPrimaryHref: string;
  heroSecondaryLabel: string;
  heroSecondaryHref: string;
  promoImageUrl: string;
  promoImagePublicId: string | null;
  promoHeading: string;
  promoDescription: string;
  promoButtonLabel: string;
  promoButtonHref: string;
  shippingFee: number;
  freeShippingThreshold: number;
  instagramUrl: string;
  facebookUrl: string;
  pinterestUrl: string;
  footerAbout: string;
};

export function SettingsForm({ initial }: { initial: SettingsFormValues }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function set<K extends keyof SettingsFormValues>(key: K, value: SettingsFormValues[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    const parsed = settingsSchema.safeParse({
      ...form,
      shippingFee: Number(form.shippingFee),
      freeShippingThreshold: Number(form.freeShippingThreshold),
    });
    if (!parsed.success) {
      setPending(false);
      setError(parsed.error.issues[0]?.message ?? "Check the settings.");
      return;
    }
    const result = await saveSettings(parsed.data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      toast.error(result.error);
      return;
    }
    toast.success("Settings saved");
    setError("");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-4xl gap-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Store name"><Input value={form.storeName} onChange={(event) => set("storeName", event.target.value)} /></Field>
        <Field label="Contact email"><Input value={form.contactEmail} onChange={(event) => set("contactEmail", event.target.value)} /></Field>
        <Field label="Phone"><Input value={form.phone} onChange={(event) => set("phone", event.target.value)} /></Field>
        <Field label="Address"><Input value={form.address} onChange={(event) => set("address", event.target.value)} /></Field>
      </div>
      <Field label="Store description"><Textarea value={form.storeDescription} onChange={(event) => set("storeDescription", event.target.value)} /></Field>
      <Field label="Announcement"><Input value={form.announcement} onChange={(event) => set("announcement", event.target.value)} /></Field>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.announcementEnabled} onChange={(event) => set("announcementEnabled", event.target.checked)} /> Show announcement bar</label>
      <Field label="Logo"><ImageUploader multiple={false} folder="settings" images={form.logoUrl ? [{ url: form.logoUrl, publicId: form.logoPublicId }] : []} onChange={(images) => { set("logoUrl", images[0]?.url ?? ""); set("logoPublicId", images[0]?.publicId ?? null); }} /></Field>
      <Field label="Hero image"><ImageUploader multiple={false} folder="settings" images={form.heroImageUrl ? [{ url: form.heroImageUrl, publicId: form.heroImagePublicId }] : []} onChange={(images) => { set("heroImageUrl", images[0]?.url ?? ""); set("heroImagePublicId", images[0]?.publicId ?? null); }} /></Field>
      <Field label="Hero heading"><Input value={form.heroHeading} onChange={(event) => set("heroHeading", event.target.value)} /></Field>
      <Field label="Hero description"><Textarea value={form.heroDescription} onChange={(event) => set("heroDescription", event.target.value)} /></Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Primary button"><Input value={form.heroPrimaryLabel} onChange={(event) => set("heroPrimaryLabel", event.target.value)} /></Field>
        <Field label="Primary link"><Input value={form.heroPrimaryHref} onChange={(event) => set("heroPrimaryHref", event.target.value)} /></Field>
        <Field label="Secondary button"><Input value={form.heroSecondaryLabel} onChange={(event) => set("heroSecondaryLabel", event.target.value)} /></Field>
        <Field label="Secondary link"><Input value={form.heroSecondaryHref} onChange={(event) => set("heroSecondaryHref", event.target.value)} /></Field>
      </div>
      <Field label="Promotional image"><ImageUploader multiple={false} folder="settings" images={form.promoImageUrl ? [{ url: form.promoImageUrl, publicId: form.promoImagePublicId }] : []} onChange={(images) => { set("promoImageUrl", images[0]?.url ?? ""); set("promoImagePublicId", images[0]?.publicId ?? null); }} /></Field>
      <Field label="Promotional heading"><Input value={form.promoHeading} onChange={(event) => set("promoHeading", event.target.value)} /></Field>
      <Field label="Promotional description"><Textarea value={form.promoDescription} onChange={(event) => set("promoDescription", event.target.value)} /></Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Promotional button"><Input value={form.promoButtonLabel} onChange={(event) => set("promoButtonLabel", event.target.value)} /></Field>
        <Field label="Promotional link"><Input value={form.promoButtonHref} onChange={(event) => set("promoButtonHref", event.target.value)} /></Field>
        <Field label="Shipping fee"><Input value={form.shippingFee} onChange={(event) => set("shippingFee", Number(event.target.value))} inputMode="decimal" /></Field>
        <Field label="Free shipping threshold"><Input value={form.freeShippingThreshold} onChange={(event) => set("freeShippingThreshold", Number(event.target.value))} inputMode="decimal" /></Field>
        <Field label="Instagram URL"><Input value={form.instagramUrl} onChange={(event) => set("instagramUrl", event.target.value)} /></Field>
        <Field label="Facebook URL"><Input value={form.facebookUrl} onChange={(event) => set("facebookUrl", event.target.value)} /></Field>
        <Field label="Pinterest URL"><Input value={form.pinterestUrl} onChange={(event) => set("pinterestUrl", event.target.value)} /></Field>
      </div>
      <Field label="Footer text"><Textarea value={form.footerAbout} onChange={(event) => set("footerAbout", event.target.value)} /></Field>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save settings"}</Button>
    </form>
  );
}
