import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { variantSku } from "../src/lib/commerce";
import { DEFAULT_SETTINGS, SHIPPING_COPY } from "../src/lib/defaults";

const connectionString = process.env.NETLIFY_DB_URL || process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Set NETLIFY_DB_URL or DATABASE_URL before seeding.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const art = (name: string) => `/juices/${name}.webp`;

const categories = [
  { name: "Fruit Juices", slug: "fruit-juices", image: art("category-fruit"), description: "Orange, mango, watermelon, and other single-fruit bottles." },
  { name: "Veggie Blends", slug: "veggie-blends", image: art("category-veggie"), description: "Carrot, beetroot, cucumber, and mint, mixed with fruit." },
  { name: "Combos", slug: "juice-combos", image: art("category-combos"), description: "Two, three, or six bottles together, for less than buying them one by one." },
];

type SeedProduct = {
  name: string;
  slug: string;
  sku: string;
  category: string;
  image: string;
  pack?: string;
  sellingPrice: number;
  originalPrice?: number;
  short: string;
  description: string;
  ingredients: string;
  featured?: boolean;
  best?: boolean;
};

// Sample catalogue. Prices, ingredients, and storage notes are placeholders to edit in the admin studio.
const products: SeedProduct[] = [
  { name: "Orange Juice", slug: "orange-juice", sku: "JUC-ORANGE", category: "fruit-juices", image: "orange", sellingPrice: 99, featured: true, best: true, short: "Sweet, a little sharp, with some pulp left in.", description: "Pressed oranges with a bit of the pulp. Serve it cold, with breakfast or on its own.", ingredients: "Orange juice." },
  { name: "Mango Juice", slug: "mango-juice", sku: "JUC-MANGO", category: "fruit-juices", image: "mango", sellingPrice: 109, featured: true, best: true, short: "Thick and sweet, like ripe mango.", description: "Ripe mango pulp thinned just enough to pour. Shake the bottle well before you open it.", ingredients: "Mango pulp, water, sugar, lemon juice." },
  { name: "Pineapple Juice", slug: "pineapple-juice", sku: "JUC-PINEAPPLE", category: "fruit-juices", image: "pineapple", sellingPrice: 99, featured: true, short: "Bright and tangy.", description: "Pineapple pressed and strained. Good over ice with a pinch of salt.", ingredients: "Pineapple juice, lemon juice." },
  { name: "Watermelon Juice", slug: "watermelon-juice", sku: "JUC-WATERMELON", category: "fruit-juices", image: "watermelon", sellingPrice: 89, featured: true, short: "Light and cooling, for hot afternoons.", description: "Watermelon with a squeeze of lime. It settles in the bottle, so give it a shake.", ingredients: "Watermelon juice, lime juice." },
  { name: "Pomegranate Juice", slug: "pomegranate-juice", sku: "JUC-POMEGRANATE", category: "fruit-juices", image: "pomegranate", sellingPrice: 149, featured: true, short: "Deep red, tart, and slightly dry.", description: "Pressed pomegranate with nothing to soften the tartness.", ingredients: "Pomegranate juice." },
  { name: "Apple Juice", slug: "apple-juice", sku: "JUC-APPLE", category: "fruit-juices", image: "apple", sellingPrice: 119, short: "Mild, golden, and easy to like.", description: "Cloudy apple juice with a soft sweetness. The one to pick for a mixed crowd.", ingredients: "Apple juice." },
  { name: "Grape Juice", slug: "grape-juice", sku: "JUC-GRAPE", category: "fruit-juices", image: "grape", sellingPrice: 109, short: "Dark grapes, full and sweet.", description: "Juice from dark grapes. Try it half and half with soda.", ingredients: "Grape juice, water, sugar." },
  { name: "Lime Mint Juice", slug: "lime-mint-juice", sku: "JUC-LIME-MINT", category: "veggie-blends", image: "lime-mint", sellingPrice: 79, featured: true, short: "Sharp lime with fresh mint.", description: "Lime and mint with a little sugar and a pinch of salt. Serve it very cold.", ingredients: "Water, lime juice, sugar, mint, salt." },
  { name: "Carrot Orange Juice", slug: "carrot-orange-juice", sku: "JUC-CARROT-ORANGE", category: "veggie-blends", image: "carrot-orange", sellingPrice: 109, featured: true, short: "Earthy carrot, lifted by orange.", description: "Half carrot, half orange, with a little ginger at the end.", ingredients: "Carrot juice, orange juice, ginger juice." },
  { name: "Beetroot Apple Juice", slug: "beetroot-apple-juice", sku: "JUC-BEETROOT-APPLE", category: "veggie-blends", image: "beetroot-apple", sellingPrice: 119, short: "Earthy beetroot sweetened with apple.", description: "Beetroot with enough apple to round it off, and a squeeze of lemon.", ingredients: "Beetroot juice, apple juice, lemon juice." },
  { name: "Green Apple Cucumber Juice", slug: "green-apple-cucumber-juice", sku: "JUC-GREEN", category: "veggie-blends", image: "green-apple-cucumber", sellingPrice: 109, short: "Crisp, green, and not too sweet.", description: "Green apple and cucumber with mint. The least sweet bottle here.", ingredients: "Green apple juice, cucumber juice, lemon juice, mint." },
  { name: "Fruit Trio", slug: "fruit-trio", sku: "JUC-COMBO-FRUIT", category: "juice-combos", image: "combo-fruit", pack: "3 × 250 ml", sellingPrice: 259, originalPrice: 287, featured: true, short: "Watermelon, orange, and pineapple.", description: "One bottle each of watermelon, orange, and pineapple juice.", ingredients: "See the watermelon, orange, and pineapple juices for ingredients." },
  { name: "Veggie Duo", slug: "veggie-duo", sku: "JUC-COMBO-VEGGIE", category: "juice-combos", image: "combo-veggie", pack: "2 × 250 ml", sellingPrice: 209, originalPrice: 228, short: "Carrot orange and beetroot apple.", description: "One bottle each of carrot orange and beetroot apple juice.", ingredients: "See the carrot orange and beetroot apple juices for ingredients." },
  { name: "Party Pack", slug: "party-pack", sku: "JUC-COMBO-PARTY", category: "juice-combos", image: "combo-party", pack: "6 × 250 ml", sellingPrice: 549, originalPrice: 614, short: "Two each of mango, orange, and pineapple.", description: "Six bottles: two mango, two orange, and two pineapple.", ingredients: "See the mango, orange, and pineapple juices for ingredients." },
];

const STORAGE = "Keep cool and out of sunlight. Chill and shake well before serving. Once opened, refrigerate and finish within 2 days.";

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
    const size = product.pack ?? "250 ml";
    await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        shortDescription: product.short,
        description: product.description,
        details: `Volume: ${size}\nIngredients: ${product.ingredients}\nStorage: ${STORAGE}`,
        shippingInfo: SHIPPING_COPY,
        categoryId: ids.get(product.category)!,
        sellingPrice: product.sellingPrice,
        originalPrice: product.originalPrice ?? null,
        stockQuantity: 40,
        isFeatured: Boolean(product.featured),
        isBestseller: Boolean(product.best),
        metaTitle: product.name,
        metaDescription: product.short,
        images: { create: [{ url: art(product.image), alt: `${product.name} bottle`, sortOrder: 0, isPrimary: true }] },
        variants: { create: [{ size, sku: variantSku(product.sku, size, ""), stockQuantity: 40 }] },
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
