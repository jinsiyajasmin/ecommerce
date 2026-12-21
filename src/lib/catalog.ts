import { cacheLife, cacheTag } from "next/cache";
import { Department, type Prisma } from "@/generated/prisma/client";
import { PAGE_SIZE, type ShopQuery } from "@/lib/commerce";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { hasDatabase } from "@/lib/database-url";
import { prisma } from "@/lib/db";
import { querySampleProducts, sampleCategoryModels, sampleFacets, sampleProductModels, sampleSettings } from "@/lib/sample-store";
import { money, optionalMoney, safeHref } from "@/lib/utils";
import type { CategoryModel, ProductCardModel, ProductDetailModel, SettingsModel } from "@/types/catalog";

const cardInclude = {
  images: { orderBy: { sortOrder: "asc" as const } },
  variants: { where: { isActive: true }, orderBy: { sku: "asc" as const } },
  category: { select: { name: true, slug: true, isActive: true } },
} satisfies Prisma.ProductInclude;

type CardRecord = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

function mapCard(product: CardRecord): ProductCardModel {
  const sellingPrice = money(product.sellingPrice);
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sellingPrice,
    originalPrice: optionalMoney(product.originalPrice),
    isNewArrival: product.isNewArrival,
    isBestseller: product.isBestseller,
    isFeatured: product.isFeatured,
    images: product.images.map((image) => ({
      id: image.id,
      url: image.url,
      alt: image.alt,
      isPrimary: image.isPrimary,
      sortOrder: image.sortOrder,
    })),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      size: variant.size,
      color: variant.color,
      colorHex: variant.colorHex,
      stockQuantity: variant.stockQuantity,
      sku: variant.sku,
      unitPrice: variant.priceOverride == null ? sellingPrice : money(variant.priceOverride),
    })),
    category: { name: product.category.name, slug: product.category.slug },
  };
}

const activeWhere: Prisma.ProductWhereInput = {
  isActive: true,
  category: { isActive: true },
};

export async function getSettings(): Promise<SettingsModel> {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  if (!hasDatabase()) return sampleSettings;
  const row = await prisma.storeSettings.findUnique({ where: { id: "default" } });
  if (!row) return DEFAULT_SETTINGS;
  return {
    storeName: row.storeName,
    storeDescription: row.storeDescription,
    logoUrl: row.logoUrl,
    contactEmail: row.contactEmail,
    phone: row.phone,
    address: row.address,
    announcement: row.announcement,
    announcementEnabled: row.announcementEnabled,
    heroImageUrl: row.heroImageUrl,
    heroHeading: row.heroHeading,
    heroDescription: row.heroDescription,
    heroPrimaryLabel: row.heroPrimaryLabel,
    heroPrimaryHref: safeHref(row.heroPrimaryHref, "/shop"),
    heroSecondaryLabel: row.heroSecondaryLabel,
    heroSecondaryHref: safeHref(row.heroSecondaryHref, "/collections"),
    promoImageUrl: row.promoImageUrl,
    promoHeading: row.promoHeading,
    promoDescription: row.promoDescription,
    promoButtonLabel: row.promoButtonLabel,
    promoButtonHref: safeHref(row.promoButtonHref, "/shop"),
    shippingFee: money(row.shippingFee),
    freeShippingThreshold: money(row.freeShippingThreshold),
    instagramUrl: row.instagramUrl,
    facebookUrl: row.facebookUrl,
    pinterestUrl: row.pinterestUrl,
    footerAbout: row.footerAbout,
  };
}

export async function getActiveCategories(): Promise<CategoryModel[]> {
  "use cache";
  cacheTag("categories");
  cacheLife("hours");
  if (!hasDatabase()) return sampleCategoryModels;
  const rows = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: row.imageUrl,
    department: row.department,
    displayOrder: row.displayOrder,
  }));
}

export async function getCategory(slug: string) {
  "use cache";
  cacheTag("categories");
  cacheLife("hours");
  if (!hasDatabase()) return sampleCategoryModels.find((category) => category.slug === slug) ?? null;
  const row = await prisma.category.findFirst({
    where: { slug, isActive: true },
  });
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: row.imageUrl,
    department: row.department,
    displayOrder: row.displayOrder,
  } satisfies CategoryModel;
}

async function products(where: Prisma.ProductWhereInput, take: number) {
  const rows = await prisma.product.findMany({
    where: { AND: [activeWhere, where] },
    include: cardInclude,
    orderBy: { createdAt: "desc" },
    take,
  });
  return rows.map(mapCard);
}

export async function getFeaturedProducts() {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  if (!hasDatabase()) return sampleProductModels.filter((product) => product.isFeatured).slice(0, 8);
  return products({ isFeatured: true }, 8);
}

export async function getNewestProducts() {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  if (!hasDatabase()) return sampleProductModels.slice(0, 8);
  return products({}, 8);
}

export async function getProduct(slug: string): Promise<ProductDetailModel | null> {
  "use cache";
  cacheTag("products", `product:${slug}`);
  cacheLife("hours");
  if (!hasDatabase()) return sampleProductModels.find((product) => product.slug === slug) ?? null;
  const row = await prisma.product.findFirst({
    where: { slug, ...activeWhere },
    include: cardInclude,
  });
  if (!row) return null;
  const card = mapCard(row);
  return {
    ...card,
    sku: row.sku,
    shortDescription: row.shortDescription,
    description: row.description,
    details: row.details,
    shippingInfo: row.shippingInfo,
    stockQuantity: row.stockQuantity,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
  };
}

export async function getRelatedProducts(categorySlug: string, productId: string) {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  if (!hasDatabase()) return sampleProductModels.filter((product) => product.category.slug === categorySlug && product.id !== productId).slice(0, 4);
  const rows = await prisma.product.findMany({
    where: { ...activeWhere, id: { not: productId }, category: { slug: categorySlug, isActive: true } },
    include: cardInclude,
    orderBy: { createdAt: "desc" },
    take: 4,
  });
  return rows.map(mapCard);
}

export async function listProductSlugs() {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  if (!hasDatabase()) return sampleProductModels.map(({ slug }) => ({ slug, updatedAt: undefined }));
  const rows = await prisma.product.findMany({
    where: activeWhere,
    select: { slug: true, updatedAt: true },
  });
  return rows.map((row) => ({ slug: row.slug, updatedAt: row.updatedAt.toISOString() }));
}

export async function listCategorySlugs() {
  "use cache";
  cacheTag("categories");
  cacheLife("hours");
  if (!hasDatabase()) return sampleCategoryModels.map(({ slug }) => ({ slug, updatedAt: undefined }));
  const rows = await prisma.category.findMany({
    where: { isActive: true },
    select: { slug: true, updatedAt: true },
  });
  return rows.map((row) => ({ slug: row.slug, updatedAt: row.updatedAt.toISOString() }));
}

export async function getShopFacets() {
  "use cache";
  cacheTag("products", "categories");
  cacheLife("hours");
  if (!hasDatabase()) return sampleFacets();
  const [categories, variants, prices] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
      select: { name: true, slug: true, department: true },
    }),
    prisma.productVariant.findMany({
      where: { isActive: true, product: activeWhere },
      select: { size: true, color: true, colorHex: true },
    }),
    prisma.product.aggregate({
      where: activeWhere,
      _min: { sellingPrice: true },
      _max: { sellingPrice: true },
    }),
  ]);
  const sizes = [...new Set(variants.map((variant) => variant.size).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const colors = new Map<string, string | null>();
  for (const variant of variants) {
    if (variant.color && !colors.has(variant.color)) colors.set(variant.color, variant.colorHex);
  }
  return {
    categories,
    sizes,
    colors: [...colors.entries()].map(([name, hex]) => ({ name, hex })),
    minPrice: prices._min.sellingPrice == null ? 0 : money(prices._min.sellingPrice),
    maxPrice: prices._max.sellingPrice == null ? 0 : money(prices._max.sellingPrice),
  };
}

export async function queryProducts(query: ShopQuery) {
  "use cache";
  cacheTag("products", "categories");
  cacheLife("hours");
  if (!hasDatabase()) return querySampleProducts(query);

  const department =
    query.department === "men"
      ? { in: [Department.MEN, Department.UNISEX] }
      : query.department === "women"
        ? { in: [Department.WOMEN, Department.UNISEX] }
        : undefined;

  const where: Prisma.ProductWhereInput = {
    ...activeWhere,
    ...(query.category ? { category: { slug: query.category, isActive: true, ...(department ? { department } : {}) } } : department ? { category: { isActive: true, department } } : {}),
    ...(query.min != null || query.max != null
      ? { sellingPrice: { gte: query.min, lte: query.max } }
      : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" } },
            { shortDescription: { contains: query.q, mode: "insensitive" } },
            { sku: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(query.sizes.length || query.colors.length
      ? {
          variants: {
            some: {
              isActive: true,
              ...(query.sizes.length ? { size: { in: query.sizes } } : {}),
              ...(query.colors.length ? { color: { in: query.colors } } : {}),
            },
          },
        }
      : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    query.sort === "price-asc" ? { sellingPrice: "asc" } : query.sort === "price-desc" ? { sellingPrice: "desc" } : { createdAt: "desc" };

  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: cardInclude,
      orderBy,
      skip: (query.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  return {
    total,
    page: query.page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    products: rows.map(mapCard),
  };
}
