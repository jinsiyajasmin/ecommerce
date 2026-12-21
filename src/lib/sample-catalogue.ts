// Pictures that have a photo in public/juices/photos (made by scripts/make-photo-art.mjs). The rest are drawn.
export const PHOTOS = [
  "orange", "mango", "pineapple", "watermelon", "pomegranate", "apple", "grape", "guava", "kiwi", "mixed-berry",
  "combo-fruit", "combo-party", "category-fruit", "category-combos", "hero",
];

export const drawn = (name: string) => `/juices/${name}.webp`;
export const photo = (name: string) => `/juices/photos/${name}.webp`;
export const art = (name: string) => (PHOTOS.includes(name) ? photo(name) : drawn(name));

export const sampleCategories = [
  { name: "Fruit Juices", slug: "fruit-juices", image: art("category-fruit"), description: "Orange, mango, watermelon, and other single-fruit bottles." },
  { name: "Combos", slug: "juice-combos", image: art("category-combos"), description: "Three or six bottles together, for less than buying them one by one." },
];

export type SampleProduct = {
  name: string;
  slug: string;
  sku: string;
  category: string;
  image: string;
  pack?: string;
  sellingPrice: number;
  /** Price of the 1 L bottle. Combos come in one pack only. */
  litrePrice?: number;
  originalPrice?: number;
  short: string;
  description: string;
  ingredients: string;
  featured?: boolean;
  best?: boolean;
};

// Sample catalogue. Prices, ingredients, and storage notes are placeholders to edit in the admin studio.
export const sampleProducts: SampleProduct[] = [
  { name: "Orange Juice", slug: "orange-juice", sku: "JUC-ORANGE", category: "fruit-juices", image: "orange", sellingPrice: 99, litrePrice: 349, featured: true, best: true, short: "Sweet, a little sharp, with some pulp left in.", description: "Pressed oranges with a bit of the pulp. Serve it cold, with breakfast or on its own.", ingredients: "Orange juice." },
  { name: "Mango Juice", slug: "mango-juice", sku: "JUC-MANGO", category: "fruit-juices", image: "mango", sellingPrice: 109, litrePrice: 379, featured: true, best: true, short: "Thick and sweet, like ripe mango.", description: "Ripe mango pulp thinned just enough to pour. Shake the bottle well before you open it.", ingredients: "Mango pulp, water, sugar, lemon juice." },
  { name: "Pineapple Juice", slug: "pineapple-juice", sku: "JUC-PINEAPPLE", category: "fruit-juices", image: "pineapple", sellingPrice: 99, litrePrice: 349, featured: true, short: "Bright and tangy.", description: "Pineapple pressed and strained. Good over ice with a pinch of salt.", ingredients: "Pineapple juice, lemon juice." },
  { name: "Watermelon Juice", slug: "watermelon-juice", sku: "JUC-WATERMELON", category: "fruit-juices", image: "watermelon", sellingPrice: 89, litrePrice: 299, featured: true, short: "Light and cooling, for hot afternoons.", description: "Watermelon with a squeeze of lime. It settles in the bottle, so give it a shake.", ingredients: "Watermelon juice, lime juice." },
  { name: "Pomegranate Juice", slug: "pomegranate-juice", sku: "JUC-POMEGRANATE", category: "fruit-juices", image: "pomegranate", sellingPrice: 149, litrePrice: 529, featured: true, short: "Deep red, tart, and slightly dry.", description: "Pressed pomegranate with nothing to soften the tartness.", ingredients: "Pomegranate juice." },
  { name: "Apple Juice", slug: "apple-juice", sku: "JUC-APPLE", category: "fruit-juices", image: "apple", sellingPrice: 119, litrePrice: 419, short: "Mild, golden, and easy to like.", description: "Cloudy apple juice with a soft sweetness. The one to pick for a mixed crowd.", ingredients: "Apple juice." },
  { name: "Grape Juice", slug: "grape-juice", sku: "JUC-GRAPE", category: "fruit-juices", image: "grape", sellingPrice: 109, litrePrice: 379, short: "Dark grapes, full and sweet.", description: "Juice from dark grapes. Try it half and half with soda.", ingredients: "Grape juice, water, sugar." },
  { name: "Guava Juice", slug: "guava-juice", sku: "JUC-GUAVA", category: "fruit-juices", image: "guava", sellingPrice: 99, litrePrice: 349, featured: true, short: "Pink guava, smooth and lightly sweet.", description: "Pink guava blended smooth with a squeeze of lime. Try it with a pinch of chilli salt.", ingredients: "Guava pulp, water, lime juice." },
  { name: "Kiwi Juice", slug: "kiwi-juice", sku: "JUC-KIWI", category: "fruit-juices", image: "kiwi", sellingPrice: 129, litrePrice: 449, featured: true, short: "Green, tangy, and bright.", description: "Ripe kiwi blended and strained, with a little apple to soften the tang.", ingredients: "Kiwi, apple juice." },
  { name: "Mixed Berry Juice", slug: "mixed-berry-juice", sku: "JUC-MIXED-BERRY", category: "fruit-juices", image: "mixed-berry", sellingPrice: 149, litrePrice: 529, short: "Strawberry, blueberry, and raspberry.", description: "A dark, berry-rich juice. Tart at first and sweet at the end.", ingredients: "Strawberry, blueberry, raspberry, apple juice." },
  { name: "Fruit Trio", slug: "fruit-trio", sku: "JUC-COMBO-FRUIT", category: "juice-combos", image: "combo-fruit", pack: "3 × 250 ml", sellingPrice: 259, originalPrice: 287, featured: true, short: "Watermelon, orange, and pineapple.", description: "One bottle each of watermelon, orange, and pineapple juice.", ingredients: "See the watermelon, orange, and pineapple juices for ingredients." },
  { name: "Party Pack", slug: "party-pack", sku: "JUC-COMBO-PARTY", category: "juice-combos", image: "combo-party", pack: "6 × 250 ml", sellingPrice: 549, originalPrice: 614, short: "Two each of mango, orange, and pineapple.", description: "Six bottles: two mango, two orange, and two pineapple.", ingredients: "See the mango, orange, and pineapple juices for ingredients." },
];

const STORAGE = "Keep cool and out of sunlight. Chill and shake well before serving. Once opened, refrigerate and finish within 2 days.";

export const SAMPLE_STOCK = 40;

/** Each size with its price, smallest first. The first one is the product's own price. */
export const sampleSizes = (product: SampleProduct) => [
  { size: product.pack ?? "250 ml", price: product.sellingPrice },
  ...(product.litrePrice ? [{ size: "1 L", price: product.litrePrice }] : []),
];

export const sampleDetails = (product: SampleProduct) =>
  `Volume: ${sampleSizes(product).map(({ size }) => size).join(" or ")}\nIngredients: ${product.ingredients}\nStorage: ${STORAGE}`;
