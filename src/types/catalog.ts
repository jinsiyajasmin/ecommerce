export type VariantModel = {
  id: string;
  size: string;
  color: string;
  colorHex: string | null;
  stockQuantity: number;
  sku: string;
  unitPrice: number;
};

export type ImageModel = {
  id: string;
  url: string;
  alt: string | null;
  isPrimary: boolean;
  sortOrder: number;
};

export type ProductCardModel = {
  id: string;
  name: string;
  slug: string;
  sellingPrice: number;
  originalPrice: number | null;
  isNewArrival: boolean;
  isBestseller: boolean;
  isFeatured: boolean;
  images: ImageModel[];
  variants: VariantModel[];
  category: { name: string; slug: string };
};

export type ProductDetailModel = ProductCardModel & {
  sku: string;
  shortDescription: string | null;
  description: string;
  details: string | null;
  shippingInfo: string | null;
  stockQuantity: number;
  metaTitle: string | null;
  metaDescription: string | null;
};

export type CategoryModel = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  department: "MEN" | "WOMEN" | "UNISEX";
  displayOrder: number;
  productCount?: number;
};

export type SettingsModel = {
  storeName: string;
  storeDescription: string;
  logoUrl: string | null;
  contactEmail: string;
  phone: string;
  address: string;
  announcement: string;
  announcementEnabled: boolean;
  heroImageUrl: string;
  heroHeading: string;
  heroDescription: string;
  heroPrimaryLabel: string;
  heroPrimaryHref: string;
  heroSecondaryLabel: string;
  heroSecondaryHref: string;
  promoImageUrl: string;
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

export type CartOption = {
  id: string;
  size: string;
  color: string;
  colorHex: string | null;
  stock: number;
  unitPrice: number;
};

export type CartItem = {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  image: string | null;
  size: string;
  color: string;
  colorHex: string | null;
  unitPrice: number;
  originalPrice: number | null;
  quantity: number;
  options: CartOption[];
};
