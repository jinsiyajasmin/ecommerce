import { z } from "zod";
import { MAX_LINE_QUANTITY } from "@/lib/commerce";
import { isAllowedImageUrl, safeHref } from "@/lib/utils";

export const loginSchema = z.object({
  email: z.email().max(160),
  password: z.string().min(8).max(200),
});

export const cartLineSchema = z.object({
  productId: z.string().min(1).max(80),
  variantId: z.string().min(1).max(80),
  quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
});

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(10).max(20),
  email: z.string().trim().max(160),
  house: z.string().trim().min(2).max(120),
  street: z.string().trim().min(3).max(160),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pinCode: z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a 6-digit PIN code"),
  instructions: z.string().trim().max(300),
  items: z.array(cartLineSchema).min(1).max(30),
});

const imageSchema = z.object({
  url: z.string().trim().refine(isAllowedImageUrl, "Upload the image before saving"),
  publicId: z.string().max(500).nullable(),
  alt: z.string().trim().max(180).optional().default(""),
});

const variantSchema = z.object({
  size: z.string().trim().max(20),
  color: z.string().trim().max(40),
  colorHex: z
    .string()
    .trim()
    .refine((value) => value === "" || /^#[0-9a-fA-F]{6}$/.test(value), "Use a hex colour"),
  stockQuantity: z.number().int().min(0).max(100000),
});

export const productSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().trim().min(2).max(140),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens"),
    sku: z
      .string()
      .trim()
      .min(2)
      .max(40)
      .regex(/^[A-Za-z0-9-]+$/, "SKU can contain letters, numbers, and hyphens"),
    shortDescription: z.string().trim().max(240).optional().default(""),
    description: z.string().trim().min(20).max(8000),
    details: z.string().trim().max(8000).optional().default(""),
    shippingInfo: z.string().trim().max(2000).optional().default(""),
    categoryId: z.string().min(1),
    sellingPrice: z.number().positive().max(1_000_000),
    originalPrice: z.number().positive().max(1_000_000).nullable(),
    isFeatured: z.boolean(),
    isNewArrival: z.boolean(),
    isBestseller: z.boolean(),
    isActive: z.boolean(),
    metaTitle: z.string().trim().max(70).optional().default(""),
    metaDescription: z.string().trim().max(180).optional().default(""),
    images: z.array(imageSchema).min(1).max(8),
    variants: z.array(variantSchema).min(1).max(80),
  })
  .superRefine((value, ctx) => {
    if (value.originalPrice != null && value.originalPrice < value.sellingPrice) {
      ctx.addIssue({
        code: "custom",
        path: ["originalPrice"],
        message: "Original price must be at least the selling price.",
      });
    }
    const keys = new Set<string>();
    value.variants.forEach((variant, index) => {
      const key = `${variant.size.toLowerCase()}|${variant.color.toLowerCase()}`;
      if (keys.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["variants", index, "size"],
          message: "Each size and colour combination must be unique.",
        });
      }
      keys.add(key);
    });
  });

export const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(400).optional().default(""),
  imageUrl: z.string().trim().refine((value) => value === "" || isAllowedImageUrl(value), "Upload a category image"),
  imagePublicId: z.string().max(500).nullable().optional(),
  department: z.enum(["MEN", "WOMEN", "UNISEX"]),
  displayOrder: z.number().int().min(0).max(999),
  isActive: z.boolean(),
});

const href = (fallback: string) =>
  z
    .string()
    .trim()
    .min(1)
    .max(200)
    .transform((value) => safeHref(value, fallback));

export const settingsSchema = z.object({
  storeName: z.string().trim().min(2).max(60),
  storeDescription: z.string().trim().min(10).max(240),
  logoUrl: z.string().trim().refine((value) => value === "" || isAllowedImageUrl(value)),
  logoPublicId: z.string().max(500).nullable().optional(),
  contactEmail: z.email().max(160),
  phone: z.string().trim().min(6).max(30),
  address: z.string().trim().min(6).max(200),
  announcement: z.string().trim().min(3).max(140),
  announcementEnabled: z.boolean(),
  heroImageUrl: z.string().trim().refine(isAllowedImageUrl, "Add a hero image"),
  heroImagePublicId: z.string().max(500).nullable().optional(),
  heroHeading: z.string().trim().min(2).max(80),
  heroDescription: z.string().trim().min(8).max(220),
  heroPrimaryLabel: z.string().trim().min(2).max(32),
  heroPrimaryHref: href("/shop"),
  heroSecondaryLabel: z.string().trim().min(2).max(40),
  heroSecondaryHref: href("/collections"),
  promoImageUrl: z.string().trim().refine(isAllowedImageUrl, "Add a promotional image"),
  promoImagePublicId: z.string().max(500).nullable().optional(),
  promoHeading: z.string().trim().min(2).max(80),
  promoDescription: z.string().trim().min(8).max(280),
  promoButtonLabel: z.string().trim().min(2).max(40),
  promoButtonHref: href("/shop"),
  shippingFee: z.number().min(0).max(10000),
  freeShippingThreshold: z.number().min(0).max(1000000),
  instagramUrl: z.string().trim().max(200),
  facebookUrl: z.string().trim().max(200),
  pinterestUrl: z.string().trim().max(200),
  footerAbout: z.string().trim().min(10).max(500),
});

export const trackSchema = z.object({
  orderNumber: z.string().trim().min(6).max(40),
  phone: z.string().trim().min(10).max(20),
});

export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
