// Cuts the product photos and banner from assets/photos into public/juices/photos.
// Run: node scripts/make-photo-art.mjs
import sharp from "sharp";

const OUT = "public/juices/photos";
const GRID = "assets/photos/bottles-grid.webp";
const BANNER = "assets/photos/banner-trio.jpg";

// Tile edges in the 1536 × 1024 grid, found from its white dividers.
const COLS = [[0, 311], [314, 615], [618, 919], [922, 1224], [1227, 1536]];
const ROWS = [[0, 510], [513, 1024]];
const TILES = [
  ["mango", "watermelon", "guava", "orange", "pineapple"],
  ["pomegranate", "kiwi", "mixed-berry", "apple", "grape"],
];
const INSET = 2; // trims the soft edge next to each divider

async function raw(image) {
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

// Background colour for each row: the lighter of the two side edges, so fruit or leaves on one edge are ignored.
function rowColours({ data, width, height }) {
  const rows = [];
  for (let y = 0; y < height; y++) {
    const side = (from, to) => {
      const sum = [0, 0, 0];
      for (let x = from; x < to; x++) for (let c = 0; c < 3; c++) sum[c] += data[(y * width + x) * 4 + c];
      return sum.map((v) => v / (to - from));
    };
    const left = side(0, 6);
    const right = side(width - 6, width);
    const pick = left[0] * 0.3 + left[1] * 0.59 + left[2] * 0.11 >= right[0] * 0.3 + right[1] * 0.59 + right[2] * 0.11 ? left : right;
    rows.push(pick);
  }
  // Where both edges show fruit, borrow the nearest row of plain background instead.
  const plain = (c) => Math.max(...c) - Math.min(...c) < 16;
  const fixed = rows.map((colour, y) => {
    if (plain(colour)) return colour;
    for (let d = 1; d < rows.length; d++) {
      if (y - d >= 0 && plain(rows[y - d])) return rows[y - d];
      if (y + d < rows.length && plain(rows[y + d])) return rows[y + d];
    }
    return colour;
  });
  // Smooth vertically so the extension has no stripes.
  return rows.map((_, y) => {
    const sum = [0, 0, 0];
    let n = 0;
    for (let k = Math.max(0, y - 12); k <= Math.min(rows.length - 1, y + 12); k++, n++) for (let c = 0; c < 3; c++) sum[c] += fixed[k][c];
    return sum.map((v) => Math.round(v / n));
  });
}

// Places the picture on a size × size canvas whose background continues the picture's own,
// with the picture's side edges faded into it.
async function square(image, size, feather = 28) {
  const src = await raw(image);
  const colours = rowColours(src);
  const top = Math.round((size - src.height) / 2);
  const left = Math.round((size - src.width) / 2);
  const bg = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++) {
    const colour = colours[Math.min(src.height - 1, Math.max(0, y - top))];
    for (let x = 0; x < size; x++) colour.forEach((v, c) => (bg[(y * size + x) * 3 + c] = v));
  }
  const faded = Buffer.from(src.data);
  // Fade only the edges that meet the added background.
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const across = left > 0 ? Math.min(x, src.width - 1 - x) : feather;
      const down = top > 0 ? Math.min(y, src.height - 1 - y) : feather;
      const edge = Math.min(across, down);
      if (edge < feather) faded[(y * src.width + x) * 4 + 3] = Math.round(255 * (edge / feather) ** 1.5);
    }
  }
  const layer = await sharp(faded, { raw: { width: src.width, height: src.height, channels: 4 } }).png().toBuffer();
  return sharp(bg, { raw: { width: size, height: size, channels: 3 } }).composite([{ input: layer, top, left }]);
}

const grid = sharp(GRID);
const tile = (row, col) => {
  const [x0, x1] = COLS[col];
  const [y0, y1] = ROWS[row];
  return grid.clone().extract({ left: x0 + INSET, top: y0 + INSET, width: x1 - x0 - INSET * 2, height: y1 - y0 - INSET * 2 });
};
const find = (name) => {
  for (const [row, names] of TILES.entries()) if (names.includes(name)) return tile(row, names.indexOf(name));
  throw new Error(name);
};

async function save(image, name, size = 1000) {
  const buffer = await image.png().toBuffer();
  await sharp(buffer).resize(size, size, { kernel: "lanczos3" }).sharpen({ sigma: 0.6 }).webp({ quality: 86 }).toFile(`${OUT}/${name}.webp`);
}

// One square photo per bottle.
for (const names of TILES) {
  for (const name of names) await save(await square(find(name), 520), name);
}

// Combos: the bottles side by side, each trimmed to its middle and blended into the next.
async function combo(names, name) {
  const width = 250;
  const overlap = 56;
  const height = 506;
  const parts = [];
  for (const [i, n] of names.entries()) {
    const t = find(n);
    const { info } = await t.clone().png().toBuffer({ resolveWithObject: true });
    const { data } = await raw(t.clone().extract({ left: Math.round((info.width - width) / 2), top: 0, width, height }));
    if (i > 0) {
      for (let y = 0; y < height; y++) for (let x = 0; x < overlap; x++) data[(y * width + x) * 4 + 3] = Math.round(255 * ((x + 1) / overlap) ** 1.2);
    }
    parts.push(await sharp(data, { raw: { width, height, channels: 4 } }).png().toBuffer());
  }
  const total = width * names.length - overlap * (names.length - 1);
  const strip = sharp({ create: { width: total, height, channels: 3, background: "#f2f1ef" } }).composite(
    parts.map((input, i) => ({ input, left: i * (width - overlap), top: 0 })),
  );
  const img = sharp(await strip.png().toBuffer());
  await save(await square(img, total), name);
}
await combo(["watermelon", "orange", "pineapple"], "combo-fruit");
await combo(["mango", "orange", "pineapple"], "combo-party");
await combo(["mango", "watermelon", "orange"], "category-combos");

// Banner: the photo as supplied, trimmed of empty floor and sky.
const banner = sharp(BANNER).extract({ left: 0, top: 150, width: 736, height: 1050 });
await banner.clone().resize(880, null, { kernel: "lanczos3" }).sharpen({ sigma: 0.5 }).webp({ quality: 86 }).toFile(`${OUT}/hero.webp`);
await save(await square(sharp(await sharp(BANNER).extract({ left: 0, top: 200, width: 736, height: 900 }).png().toBuffer()), 900), "category-fruit");
console.log("done");
