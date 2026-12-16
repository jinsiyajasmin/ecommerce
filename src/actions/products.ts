"use server";

import { variantSku } from "@/lib/commerce";
import { touchStore } from "@/lib/cache-tags";
import { isUniqueConflict, prisma } from "@/lib/db";
import { removeStoredImage } from "@/lib/storage";
import { cleanText } from "@/lib/utils";
import { productSchema } from "@/lib/validators";
import { guardAction } from "@/actions/auth";

async function nextVariantSku(
  productSku: string,
  size: string,
  color: string,
  used: Set<string>,
  findSku: (sku: string) => Promise<boolean>,
) {
  for (let index = 0; index < 30; index += 1) {
    const sku = variantSku(productSku, size, color, index);
    if (used.has(sku)) continue;
    if (await findSku(sku)) continue;
    used.add(sku);
    return sku;
  }
  throw new Error("Could not create a unique variant SKU.");
}

export async function saveProduct(input: unknown) {
  await guardAction();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the product details." };
  const data = parsed.data;
  const sku = data.sku.toUpperCase();

  const [slugOwner, skuOwner, category] = await Promise.all([
    prisma.product.findUnique({ where: { slug: data.slug } }),
    prisma.product.findUnique({ where: { sku } }),
    prisma.category.findUnique({ where: { id: data.categoryId } }),
  ]);
  if (slugOwner && slugOwner.id !== data.id) return { ok: false as const, error: "That URL slug is already used." };
  if (skuOwner && skuOwner.id !== data.id) return { ok: false as const, error: "That SKU is already used." };
  if (!category) return { ok: false as const, error: "Choose a category." };

  const previous = data.id
    ? await prisma.product.findUnique({ where: { id: data.id }, include: { images: true } })
    : null;
  if (data.id && !previous) return { ok: false as const, error: "That product no longer exists." };

  const stockQuantity = data.variants.reduce((sum, variant) => sum + variant.stockQuantity, 0);
  const productData = {
    name: cleanText(data.name),
    slug: data.slug,
    sku,
    shortDescription: cleanText(data.shortDescription || "") || null,
    description: cleanText(data.description),
    details: cleanText(data.details || "") || null,
    shippingInfo: cleanText(data.shippingInfo || "") || null,
    categoryId: data.categoryId,
    sellingPrice: data.sellingPrice,
    originalPrice: data.originalPrice,
    stockQuantity,
    isFeatured: data.isFeatured,
    isNewArrival: data.isNewArrival,
    isBestseller: data.isBestseller,
    isActive: data.isActive,
    metaTitle: cleanText(data.metaTitle || "") || null,
    metaDescription: cleanText(data.metaDescription || "") || null,
  };

  try {
    const saved = await prisma.$transaction(async (tx) => {
      const product = previous
        ? await tx.product.update({ where: { id: previous.id }, data: productData })
        : await tx.product.create({ data: productData });
      await tx.productImage.deleteMany({ where: { productId: product.id } });
      await tx.productVariant.deleteMany({ where: { productId: product.id } });
      await tx.productImage.createMany({
        data: data.images.map((image, index) => ({
          productId: product.id,
          url: image.url,
          publicId: image.publicId,
          alt: cleanText(image.alt || data.name),
          sortOrder: index,
          isPrimary: index === 0,
        })),
      });
      const used = new Set<string>();
      const variants = [];
      for (const variant of data.variants) {
        const variantCode = await nextVariantSku(sku, variant.size, variant.color, used, async (code) => {
          const existing = await tx.productVariant.findUnique({ where: { sku: code } });
          return Boolean(existing);
        });
        variants.push({
          productId: product.id,
          size: cleanText(variant.size),
          color: cleanText(variant.color),
          colorHex: variant.colorHex || null,
          sku: variantCode,
          stockQuantity: variant.stockQuantity,
          isActive: true,
        });
      }
      await tx.productVariant.createMany({ data: variants });
      return product;
    });

    const removed = previous?.images.filter((image) => !data.images.some((next) => next.url === image.url)) ?? [];
    await Promise.all(removed.map((image) => removeStoredImage(image.publicId).catch(() => undefined)));
    touchStore([saved.slug, previous?.slug ?? ""]);
    return { ok: true as const, id: saved.id };
  } catch (error) {
    if (isUniqueConflict(error)) return { ok: false as const, error: "A product with those details already exists." };
    console.error(error);
    return { ok: false as const, error: "Could not save the product." };
  }
}

export async function deleteProduct(id: string) {
  await guardAction();
  const product = await prisma.product.findUnique({ where: { id }, include: { images: true } });
  if (!product) return { ok: false as const, error: "That product no longer exists." };
  await prisma.product.delete({ where: { id } });
  await Promise.all(product.images.map((image) => removeStoredImage(image.publicId).catch(() => undefined)));
  touchStore([product.slug]);
  return { ok: true as const };
}

export async function setProductFlag(id: string, flag: "isActive" | "isFeatured" | "isNewArrival" | "isBestseller", value: boolean) {
  await guardAction();
  const product = await prisma.product.update({ where: { id }, data: { [flag]: value } });
  touchStore([product.slug]);
  return { ok: true as const };
}
