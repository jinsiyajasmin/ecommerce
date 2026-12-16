import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Department } from "../src/generated/prisma/client";
import { variantSku } from "../src/lib/commerce";
import { DEFAULT_SETTINGS, SHIPPING_COPY } from "../src/lib/defaults";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`;

const ivory = { name: "Ivory", hex: "#f3eee6" };
const white = { name: "White", hex: "#f7f7f5" };
const black = { name: "Black", hex: "#161616" };
const charcoal = { name: "Charcoal", hex: "#3a3a3a" };
const navy = { name: "Navy", hex: "#1c2938" };
const sage = { name: "Sage", hex: "#8b927b" };
const camel = { name: "Camel", hex: "#c4a574" };
const burgundy = { name: "Burgundy", hex: "#6e2e38" };

const categories: {
  name: string;
  slug: string;
  department: Department;
  displayOrder: number;
  image: string;
  description: string;
}[] = [
  { name: "Men's Shirts", slug: "mens-shirts", department: "MEN", displayOrder: 1, image: photo("photo-1596755094514-f87e34085b2c"), description: "Cotton and linen shirts with a quiet shoulder." },
  { name: "Women's Dresses", slug: "womens-dresses", department: "WOMEN", displayOrder: 2, image: photo("photo-1515372039744-b8f02a3ae446"), description: "Dresses cut to be worn from day into evening." },
  { name: "T-Shirts", slug: "t-shirts", department: "UNISEX", displayOrder: 3, image: photo("photo-1521572163474-6864f9cf17ab"), description: "Heavy and fine knits in colours that stay clean." },
  { name: "Trousers", slug: "trousers", department: "UNISEX", displayOrder: 4, image: photo("photo-1473966968600-fa801b869a1a"), description: "Pleats, wide legs, and cloth with a dry hand." },
  { name: "Casual Wear", slug: "casual-wear", department: "UNISEX", displayOrder: 5, image: photo("photo-1434389677669-e08b4cac3105"), description: "Overshirts and knits for unplanned days." },
  { name: "New Arrivals", slug: "new-arrivals", department: "UNISEX", displayOrder: 6, image: photo("photo-1483985988355-763728e1935b"), description: "The latest pieces added to the studio." },
];

type SeedProduct = {
  name: string;
  slug: string;
  sku: string;
  category: string;
  sellingPrice: number;
  originalPrice?: number;
  short: string;
  description: string;
  details: string;
  featured?: boolean;
  newest?: boolean;
  best?: boolean;
  sizes: string[];
  colors: { name: string; hex: string }[];
  images: string[];
  stock: number;
};

const products: SeedProduct[] = [
  {
    name: "Oversized Cotton Shirt",
    slug: "oversized-cotton-shirt",
    sku: "AUR-OCS",
    category: "mens-shirts",
    sellingPrice: 2499,
    originalPrice: 3299,
    short: "A full cotton shirt with a lowered shoulder and a clean placket.",
    description: "Cut from compact cotton with a soft wash, the oversized shirt sits away from the body without losing its line. Wear it open over a tee or buttoned on its own.",
    details: "100% cotton.\nMother-of-pearl buttons.\nMachine wash cold and hang dry.",
    featured: true,
    best: true,
    sizes: ["S", "M", "L", "XL"],
    colors: [ivory, charcoal, sage],
    images: [photo("photo-1596755094514-f87e34085b2c"), photo("photo-1602810318383-e386cc2a3ccf")],
    stock: 8,
  },
  {
    name: "Linen Relaxed Shirt",
    slug: "linen-relaxed-shirt",
    sku: "AUR-LRS",
    category: "mens-shirts",
    sellingPrice: 2899,
    short: "Washed linen with a camp collar and a longer back hem.",
    description: "The linen is garment-washed so it looks lived-in from the first wear. A camp collar and a single chest pocket keep it unfussy.",
    details: "100% linen.\nDry clean or gentle cold wash.",
    newest: true,
    sizes: ["S", "M", "L", "XL"],
    colors: [ivory, navy],
    images: [photo("photo-1602810318383-e386cc2a3ccf"), photo("photo-1598033129183-c4f50c736f10")],
    stock: 6,
  },
  {
    name: "Silk Slip Dress",
    slug: "silk-slip-dress",
    sku: "AUR-SSD",
    category: "womens-dresses",
    sellingPrice: 4599,
    originalPrice: 5999,
    short: "A bias-cut slip with a narrow strap and a fluid hem.",
    description: "Cut on the bias so it moves with you. The silk has a dry shine rather than a gloss, and the hem finishes just below the knee.",
    details: "Silk satin.\nDry clean only.\nFully lined.",
    featured: true,
    sizes: ["XS", "S", "M", "L"],
    colors: [ivory, black, burgundy],
    images: [photo("photo-1515372039744-b8f02a3ae446"), photo("photo-1539008835657-9e8e9680c956")],
    stock: 5,
  },
  {
    name: "Column Evening Dress",
    slug: "column-evening-dress",
    sku: "AUR-CED",
    category: "womens-dresses",
    sellingPrice: 6299,
    short: "A narrow column with a high neck and a covered back.",
    description: "Designed for long dinners and quiet rooms. The column follows the body without clinging, and the neckline stays high.",
    details: "Stretch crepe.\nConcealed zip.\nDry clean only.",
    sizes: ["XS", "S", "M", "L"],
    colors: [black, burgundy],
    images: [photo("photo-1566174053879-31528523f8ae"), photo("photo-1496747611176-843222e1e57c")],
    stock: 4,
  },
  {
    name: "Essential Crew T-Shirt",
    slug: "essential-crew-t-shirt",
    sku: "AUR-ECT",
    category: "t-shirts",
    sellingPrice: 1299,
    originalPrice: 1699,
    short: "A fine jersey crew with a rib that keeps its shape.",
    description: "The everyday tee, cut a little longer in the body and finished with a tidy neck rib. It layers under shirts or stands alone.",
    details: "100% cotton jersey.\nMade to be washed often.",
    best: true,
    newest: true,
    sizes: ["S", "M", "L", "XL"],
    colors: [white, black, sage],
    images: [photo("photo-1521572163474-6864f9cf17ab"), photo("photo-1583743814966-8936f5b7be1a")],
    stock: 12,
  },
  {
    name: "Heavyweight Studio Tee",
    slug: "heavyweight-studio-tee",
    sku: "AUR-HST",
    category: "t-shirts",
    sellingPrice: 1599,
    short: "A dense cotton tee with a dropped shoulder.",
    description: "Heavier cloth, a slightly dropped shoulder, and a neckline that does not gape. The colour stays even after repeated washes.",
    details: "240 gsm cotton.\nPre-shrunk.",
    sizes: ["S", "M", "L", "XL"],
    colors: [charcoal, ivory],
    images: [photo("photo-1576566588028-4147f3842f27"), photo("photo-1523381210434-271e8be1f52b")],
    stock: 10,
  },
  {
    name: "Tailored Pleat Trousers",
    slug: "tailored-pleat-trousers",
    sku: "AUR-TPT",
    category: "trousers",
    sellingPrice: 3999,
    originalPrice: 4999,
    short: "A single pleat, a straight leg, and a cloth with a dry hand.",
    description: "Tailored without being stiff. The single pleat gives room through the hip, and the leg falls straight to the shoe.",
    details: "Wool blend.\nDry clean.\nUnfinished hem can be taken up.",
    featured: true,
    sizes: ["28", "30", "32", "34"],
    colors: [charcoal, camel],
    images: [photo("photo-1594938298603-c8148c4dae35"), photo("photo-1473966968600-fa801b869a1a")],
    stock: 6,
  },
  {
    name: "Wide-Leg Trouser",
    slug: "wide-leg-trouser",
    sku: "AUR-WLT",
    category: "trousers",
    sellingPrice: 3499,
    short: "A high rise and a full leg in washed cotton.",
    description: "The wide leg is generous from the hip down and finishes at the ankle. Washed cotton means it creases in a way that looks considered.",
    details: "Washed cotton twill.\nSide pockets.\nMachine wash cold.",
    sizes: ["28", "30", "32", "34"],
    colors: [ivory, black],
    images: [photo("photo-1473966968600-fa801b869a1a"), photo("photo-1594938298603-c8148c4dae35")],
    stock: 7,
  },
  {
    name: "Cotton Overshirt",
    slug: "cotton-overshirt",
    sku: "AUR-COS",
    category: "new-arrivals",
    sellingPrice: 3199,
    short: "A shirt-jacket in dense cotton with patch pockets.",
    description: "Sits between a shirt and a light jacket. Two patch pockets, a firm collar, and enough weight to wear over a tee on cooler evenings.",
    details: "Dense cotton twill.\nHorn buttons.\nMachine wash cold.",
    newest: true,
    featured: true,
    sizes: ["S", "M", "L", "XL"],
    colors: [camel, navy],
    images: [photo("photo-1617137968427-85924c800a22"), photo("photo-1552374196-1ab2a1c593e8")],
    stock: 6,
  },
  {
    name: "Knit Polo",
    slug: "knit-polo",
    sku: "AUR-KPO",
    category: "casual-wear",
    sellingPrice: 2799,
    short: "A fine-gauge polo with a soft collar and a clean placket.",
    description: "Knitted rather than cut from jersey, so the collar sits without flopping. The gauge is fine enough for warmer rooms.",
    details: "Cotton knit.\nMother-of-pearl buttons.\nLay flat to dry.",
    newest: true,
    sizes: ["S", "M", "L", "XL"],
    colors: [ivory, navy, sage],
    images: [photo("photo-1552374196-1ab2a1c593e8"), photo("photo-1487222477894-8943e31ef7b2")],
    stock: 8,
  },
];

async function main() {
  const existingSettings = await prisma.storeSettings.findUnique({ where: { id: "default" } });
  if (!existingSettings) {
    await prisma.storeSettings.create({
      data: {
        id: "default",
        ...DEFAULT_SETTINGS,
        shippingFee: DEFAULT_SETTINGS.shippingFee,
        freeShippingThreshold: DEFAULT_SETTINGS.freeShippingThreshold,
      },
    });
  }

  for (const category of categories) {
    const existing = await prisma.category.findUnique({ where: { slug: category.slug } });
    if (!existing) {
      await prisma.category.create({
        data: {
          name: category.name,
          slug: category.slug,
          description: category.description,
          imageUrl: category.image,
          department: category.department,
          displayOrder: category.displayOrder,
          isActive: true,
        },
      });
    }
  }

  const categoryRows = await prisma.category.findMany();
  const categoryId = new Map(categoryRows.map((category) => [category.slug, category.id]));

  for (const product of products) {
    const existing = await prisma.product.findUnique({ where: { sku: product.sku } });
    if (existing) continue;
    const category = categoryId.get(product.category);
    if (!category) throw new Error(`Missing category ${product.category}`);
    const variants = product.sizes.flatMap((size) =>
      product.colors.map((color) => ({
        size,
        color: color.name,
        colorHex: color.hex,
        sku: variantSku(product.sku, size, color.name),
        stockQuantity: product.stock,
        isActive: true,
      })),
    );
    await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        shortDescription: product.short,
        description: product.description,
        details: product.details,
        shippingInfo: SHIPPING_COPY,
        categoryId: category,
        sellingPrice: product.sellingPrice,
        originalPrice: product.originalPrice ?? null,
        stockQuantity: variants.reduce((sum, variant) => sum + variant.stockQuantity, 0),
        isFeatured: Boolean(product.featured),
        isNewArrival: Boolean(product.newest),
        isBestseller: Boolean(product.best),
        isActive: true,
        metaTitle: product.name,
        metaDescription: product.short,
        images: {
          create: product.images.map((url, index) => ({
            url,
            alt: product.name,
            sortOrder: index,
            isPrimary: index === 0,
          })),
        },
        variants: { create: variants },
      },
    });
  }

  const adminCount = await prisma.admin.count();
  if (adminCount === 0) {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME?.trim() || "Store Admin";
    if (!email || !password || password.length < 8) {
      throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters) before seeding the first admin.");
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
