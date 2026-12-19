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

const art = (name: string) => `/pickles/${name}.webp`;

const categories = [
  { name: "Vegetable Pickles", slug: "vegetable-pickles", image: art("category-vegetable"), description: "Mango, lemon, garlic, and sweeter fruit pickles." },
  { name: "Non-Veg Pickles", slug: "non-veg-pickles", image: art("category-non-vegetarian"), description: "Fish, prawn, mussels, chicken, and beef." },
  { name: "Combos", slug: "pickle-combos", image: art("category-combos"), description: "Two or three jars together, for less than buying them one by one." },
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
  { name: "Cut Mango Pickle", slug: "cut-mango-pickle", sku: "AUR-MANGO", category: "vegetable-pickles", image: "cut-mango", sellingPrice: 189, featured: true, best: true, short: "Raw mango in chilli and mustard. Sour, hot, and good with everything.", description: "Firm pieces of raw mango in a red chilli masala with mustard, fenugreek, and curry leaves. Eat it with rice and curd, or alongside a biryani.", ingredients: "Raw mango, sesame oil, chilli powder, salt, garlic, mustard, fenugreek, vinegar, curry leaves." },
  { name: "Lemon Pickle", slug: "lemon-pickle", sku: "AUR-LEMON", category: "vegetable-pickles", image: "lemon", sellingPrice: 189, featured: true, short: "Soft lemon pieces with a sharp, salty finish.", description: "Lemons left to soften in salt, then mixed with chilli, garlic, and asafoetida. A small spoon is enough for a plate of rice.", ingredients: "Lemon, sesame oil, chilli powder, salt, garlic, green chilli, vinegar, asafoetida, curry leaves." },
  { name: "Garlic Pickle", slug: "garlic-pickle", sku: "AUR-GARLIC", category: "vegetable-pickles", image: "garlic", sellingPrice: 219, short: "Whole garlic cloves, cooked until mellow.", description: "Whole cloves cooked slowly in sesame oil so they turn soft and slightly sweet, then finished with chilli and a little vinegar.", ingredients: "Garlic, sesame oil, chilli powder, salt, vinegar, jaggery, mustard, fenugreek, curry leaves." },
  { name: "Tamarind Ginger Pickle", slug: "tamarind-ginger-pickle", sku: "AUR-GINGER", category: "vegetable-pickles", image: "tamarind-ginger", sellingPrice: 219, short: "Puli inji: sweet, sour, and warm with ginger.", description: "The dark ginger and tamarind relish served at a Kerala sadya. Jaggery rounds off the heat.", ingredients: "Ginger, tamarind, jaggery, green chilli, sesame oil, salt, mustard, curry leaves." },
  { name: "Pineapple Pickle", slug: "pineapple-pickle", sku: "AUR-PINE", category: "vegetable-pickles", image: "pineapple", sellingPrice: 219, short: "Sweet pineapple with a slow chilli heat.", description: "Pineapple pieces cooked down with chilli and mustard. The mildest jar here, and an easy one to start with.", ingredients: "Pineapple, sesame oil, sugar, chilli powder, salt, vinegar, mustard, curry leaves." },
  { name: "Dates Pickle", slug: "dates-pickle", sku: "AUR-DATES", category: "vegetable-pickles", image: "dates", sellingPrice: 229, short: "Sticky, sweet, and sour. Made for biryani.", description: "Chopped dates in a tamarind and vinegar masala. It is the sweet one on the plate next to a Malabar biryani.", ingredients: "Dates, vinegar, tamarind, garlic, ginger, chilli powder, sesame oil, salt, curry leaves." },
  { name: "Fish Pickle", slug: "fish-pickle", sku: "AUR-FISH", category: "non-veg-pickles", image: "fish", sellingPrice: 399, featured: true, short: "Fried fish pieces in a vinegar and chilli masala.", description: "Pieces of fish fried firm, then rested in a masala of chilli, garlic, ginger, and vinegar.", ingredients: "Fish, sesame oil, chilli powder, garlic, ginger, vinegar, salt, mustard, fenugreek, curry leaves. Contains fish." },
  { name: "Prawn Pickle", slug: "prawn-pickle", sku: "AUR-PRAWN", category: "non-veg-pickles", image: "prawn", sellingPrice: 449, featured: true, best: true, short: "Fried prawns with garlic, ginger, and chilli.", description: "Cleaned prawns fried until they have some bite, then mixed into a garlic-heavy masala. Good with plain rice and moru.", ingredients: "Prawns, sesame oil, garlic, ginger, chilli powder, vinegar, salt, mustard, curry leaves. Contains crustaceans." },
  { name: "Mussels Pickle", slug: "mussels-pickle", sku: "AUR-MUSSEL", category: "non-veg-pickles", image: "mussels", sellingPrice: 549, featured: true, short: "Kallummakkaya, the Malabar coast favourite.", description: "Mussels fried with spices and packed in masala. Chewy, peppery, and hard to find outside north Kerala.", ingredients: "Mussels, sesame oil, chilli powder, pepper, garlic, ginger, vinegar, salt, curry leaves. Contains molluscs." },
  { name: "Chicken Pickle", slug: "chicken-pickle", sku: "AUR-CHICKEN", category: "non-veg-pickles", image: "chicken", sellingPrice: 479, featured: true, short: "Small boneless pieces, well fried and well spiced.", description: "Boneless chicken cut small and fried, then mixed with a thick masala. Works as a side or straight into a chapati roll.", ingredients: "Chicken, sesame oil, chilli powder, garlic, ginger, garam masala, vinegar, salt, curry leaves." },
  { name: "Beef Pickle", slug: "beef-pickle", sku: "AUR-BEEF", category: "non-veg-pickles", image: "beef", sellingPrice: 499, featured: true, short: "Dark, peppery beef in a thick masala.", description: "Beef cooked, shredded into small pieces, and fried dark with pepper and garlic before it goes into the jar.", ingredients: "Beef, sesame oil, pepper, chilli powder, garlic, ginger, garam masala, vinegar, salt, curry leaves." },
  { name: "Everyday Veg Combo", slug: "everyday-veg-combo", sku: "AUR-COMBO-VEG", category: "pickle-combos", image: "combo-veg", pack: "3 × 400 g", sellingPrice: 539, originalPrice: 597, featured: true, short: "Cut mango, lemon, and garlic.", description: "One jar each of cut mango, lemon, and garlic pickle.", ingredients: "See the cut mango, lemon, and garlic pickles for ingredients." },
  { name: "Seafood Combo", slug: "seafood-combo", sku: "AUR-COMBO-SEA", category: "pickle-combos", image: "combo-seafood", pack: "2 × 400 g", sellingPrice: 769, originalPrice: 848, short: "Fish and prawn.", description: "One jar each of fish and prawn pickle.", ingredients: "See the fish and prawn pickles for ingredients. Contains fish and crustaceans." },
  { name: "Mixed Combo", slug: "mixed-combo", sku: "AUR-COMBO-MIX", category: "pickle-combos", image: "combo-mixed", pack: "3 × 400 g", sellingPrice: 999, originalPrice: 1117, short: "Chicken, prawn, and cut mango.", description: "One jar each of chicken, prawn, and cut mango pickle.", ingredients: "See the chicken, prawn, and cut mango pickles for ingredients. Contains crustaceans." },
];

const STORAGE = "Keep in a cool, dry place. Refrigerate after opening and always use a clean, dry spoon.";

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
    const size = product.pack ?? "400 g";
    await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        shortDescription: product.short,
        description: product.description,
        details: `Net weight: ${size}\nIngredients: ${product.ingredients}\nStorage: ${STORAGE}`,
        shippingInfo: SHIPPING_COPY,
        categoryId: ids.get(product.category)!,
        sellingPrice: product.sellingPrice,
        originalPrice: product.originalPrice ?? null,
        stockQuantity: 40,
        isFeatured: Boolean(product.featured),
        isBestseller: Boolean(product.best),
        metaTitle: product.name,
        metaDescription: product.short,
        images: { create: [{ url: art(product.image), alt: `${product.name} jar`, sortOrder: 0, isPrimary: true }] },
        variants: { create: [{ size, sku: variantSku(product.sku, size, ""), stockQuantity: 40 }] },
      },
    });
  }
}

async function main() {
  const seeded = await prisma.category.findFirst({ where: { slug: { in: categories.map((category) => category.slug) } } });
  // Opt-in, runs once: hides the previous catalogue (nothing is deleted) and applies the pickle store settings.
  const replace = process.env.REPLACE_CATALOGUE === "1" && !seeded;

  if (replace) {
    await prisma.category.updateMany({ data: { isActive: false } });
    await prisma.storeSettings.upsert({ where: { id: "default" }, create: { id: "default", ...DEFAULT_SETTINGS }, update: DEFAULT_SETTINGS });
  } else if (!(await prisma.storeSettings.findUnique({ where: { id: "default" } }))) {
    await prisma.storeSettings.create({ data: { id: "default", ...DEFAULT_SETTINGS } });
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
