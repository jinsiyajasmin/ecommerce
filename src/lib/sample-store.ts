import { PAGE_SIZE, variantSku, type ShopQuery } from "@/lib/commerce";
import { DEFAULT_SETTINGS, SHIPPING_COPY } from "@/lib/defaults";
import { art, SAMPLE_STOCK, sampleCategories, sampleDetails, sampleProducts, sampleSize } from "@/lib/sample-catalogue";
import type { CategoryModel, ProductDetailModel, SettingsModel } from "@/types/catalog";

// Read-only stand-in for the catalogue queries, used when no database is connected.

export const sampleSettings: SettingsModel = {
  ...DEFAULT_SETTINGS,
  announcement: "Preview: online ordering is not open yet",
  heroDescription: "Orange, mango, watermelon, lime mint and more. Have a look around; online ordering is not open yet.",
};

export const sampleCategoryModels: CategoryModel[] = sampleCategories.map((category, index) => ({
  id: category.slug,
  name: category.name,
  slug: category.slug,
  description: category.description,
  imageUrl: category.image,
  department: "UNISEX",
  displayOrder: index + 1,
}));

export const sampleProductModels: ProductDetailModel[] = sampleProducts.map((product) => {
  const size = sampleSize(product);
  return {
    id: product.slug,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    sellingPrice: product.sellingPrice,
    originalPrice: product.originalPrice ?? null,
    isNewArrival: false,
    isBestseller: Boolean(product.best),
    isFeatured: Boolean(product.featured),
    images: [{ id: product.slug, url: art(product.image), alt: `${product.name} bottle`, isPrimary: true, sortOrder: 0 }],
    variants: [
      { id: product.slug, size, color: "", colorHex: null, stockQuantity: SAMPLE_STOCK, sku: variantSku(product.sku, size, ""), unitPrice: product.sellingPrice },
    ],
    category: { name: sampleCategories.find((category) => category.slug === product.category)!.name, slug: product.category },
    shortDescription: product.short,
    description: product.description,
    details: sampleDetails(product),
    shippingInfo: SHIPPING_COPY,
    stockQuantity: SAMPLE_STOCK,
    metaTitle: product.name,
    metaDescription: product.short,
  };
});

export function sampleFacets() {
  const prices = sampleProductModels.map((product) => product.sellingPrice);
  return {
    categories: sampleCategoryModels.map(({ name, slug, department }) => ({ name, slug, department })),
    sizes: [...new Set(sampleProductModels.flatMap((product) => product.variants.map((variant) => variant.size)))].sort((a, b) => a.localeCompare(b)),
    colors: [] as { name: string; hex: string | null }[],
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
  };
}

export function querySampleProducts(query: ShopQuery) {
  const text = query.q.toLowerCase();
  const matches = sampleProductModels.filter(
    (product) =>
      (!query.category || product.category.slug === query.category) &&
      (query.min == null || product.sellingPrice >= query.min) &&
      (query.max == null || product.sellingPrice <= query.max) &&
      (!text || [product.name, product.shortDescription, product.sku].some((value) => value?.toLowerCase().includes(text))) &&
      (!query.sizes.length || product.variants.some((variant) => query.sizes.includes(variant.size))) &&
      (!query.colors.length || product.variants.some((variant) => query.colors.includes(variant.color))),
  );
  if (query.sort === "price-asc") matches.sort((a, b) => a.sellingPrice - b.sellingPrice);
  if (query.sort === "price-desc") matches.sort((a, b) => b.sellingPrice - a.sellingPrice);
  return {
    total: matches.length,
    page: query.page,
    pages: Math.max(1, Math.ceil(matches.length / PAGE_SIZE)),
    products: matches.slice((query.page - 1) * PAGE_SIZE, query.page * PAGE_SIZE),
  };
}
