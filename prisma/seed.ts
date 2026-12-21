import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { variantSku } from "../src/lib/commerce";
import { databaseUrl } from "../src/lib/database-url";
import { DEFAULT_SETTINGS, SHIPPING_COPY } from "../src/lib/defaults";
import { art, drawn, photo, PHOTOS, SAMPLE_STOCK, sampleCategories as categories, sampleDetails, sampleProducts as products, sampleSizes } from "../src/lib/sample-catalogue";

const connectionString = databaseUrl();
if (!connectionString) {
  throw new Error("Set NETLIFY_DB_URL or DATABASE_URL before seeding.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function seedCatalogue() {
  const ids = new Map<string, string>();
  for (const [index, category] of categories.entries()) {
    const row = await prisma.category.create({
      data: { name: category.name, slug: category.slug, description: category.description, imageUrl: category.image, displayOrder: index + 1 },
    });
    ids.set(category.slug, row.id);
  }
  // Listings show the newest first, so create the last product first.
  for (const product of [...products].reverse()) {
    const sizes = sampleSizes(product);
    await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        shortDescription: product.short,
        description: product.description,
        details: sampleDetails(product),
        shippingInfo: SHIPPING_COPY,
        categoryId: ids.get(product.category)!,
        sellingPrice: product.sellingPrice,
        originalPrice: product.originalPrice ?? null,
        stockQuantity: SAMPLE_STOCK * sizes.length,
        isFeatured: Boolean(product.featured),
        isBestseller: Boolean(product.best),
        metaTitle: product.name,
        metaDescription: product.short,
        images: { create: [{ url: art(product.image), alt: `${product.name} bottle`, sortOrder: 0, isPrimary: true }] },
        variants: {
          create: sizes.map(({ size, price }) => ({
            size,
            sku: variantSku(product.sku, size, ""),
            stockQuantity: SAMPLE_STOCK,
            priceOverride: price === product.sellingPrice ? null : price,
          })),
        },
      },
    });
  }
}

async function main() {
  const seeded = await prisma.category.findFirst({ where: { slug: { in: categories.map((category) => category.slug) } } });
  // Opt-in, runs once: hides the previous catalogue (nothing is deleted) and applies the juice store settings.
  const replace = process.env.REPLACE_CATALOGUE === "1" && !seeded;

  if (replace) {
    await prisma.category.updateMany({ data: { isActive: false } });
    await prisma.storeSettings.upsert({ where: { id: "default" }, create: { id: "default", ...DEFAULT_SETTINGS }, update: DEFAULT_SETTINGS });
  } else if (!(await prisma.storeSettings.findUnique({ where: { id: "default" } }))) {
    await prisma.storeSettings.create({ data: { id: "default", ...DEFAULT_SETTINGS } });
  }

  // Carry the rename to databases still using the earlier sample name. A name set in the admin is left alone.
  await prisma.storeSettings.updateMany({ where: { storeName: "Aurelle Juices" }, data: { storeName: DEFAULT_SETTINGS.storeName } });

  // Swap the earlier drawn sample pictures for the photos. Pictures chosen in the admin are left alone.
  for (const name of PHOTOS) {
    const [from, to] = [drawn(name), photo(name)];
    await prisma.productImage.updateMany({ where: { url: from }, data: { url: to } });
    await prisma.category.updateMany({ where: { imageUrl: from }, data: { imageUrl: to } });
    await prisma.storeSettings.updateMany({ where: { heroImageUrl: from }, data: { heroImageUrl: to } });
    await prisma.storeSettings.updateMany({ where: { promoImageUrl: from }, data: { promoImageUrl: to } });
  }

  if (replace || (await prisma.category.count()) === 0) await seedCatalogue();

  const adminCount = await prisma.admin.count();
  if (adminCount === 0) {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME?.trim() || "Store Admin";
    if (!email || !password || password.length < 8) {
      console.warn("Skipped the admin account. Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters) to create it.");
      return;
    }
    await prisma.admin.create({
      data: {
        email,
        name,
        passwordHash: await hash(password, 12),
        role: "SUPER_ADMIN",
      },
    });
    console.log(`Created admin ${email}`);
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
