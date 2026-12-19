// Draws the sample jar artwork in public/pickles. Run: node scripts/generate-pickle-art.mjs
// Replace these with real product photos from the admin studio whenever you have them.
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/pickles");
const BRAND = "Aurelle";
const ROUND = "'Arial Rounded MT Bold','Arial',sans-serif";
const MALAYALAM = "'Malayalam Sangam MN','Noto Sans Malayalam',sans-serif";

function random(seed) {
  let a = [...seed].reduce((sum, c) => Math.imul(sum ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const leaf = (x, y, r, s = 1, c = "#3f7d34") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C18-26 62-28 92 0C62 24 18 24 0 0Z" fill="${c}"/><path d="M4 0H84" stroke="#fff" stroke-opacity=".35" stroke-width="3"/></g>`;
const chilli = (x, y, r, s = 1, c = "#d02a1c") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C30-22 92-18 128 22C88 12 40 26 6 18Z" fill="${c}"/><path d="M4 8C-8 4-16-4-20-14" stroke="#3f7d34" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;

// Each icon is drawn around 0,0 in roughly a 200 x 130 box.
const icons = {
  mango: `${leaf(-14, -52, -24)}<path d="M-86 14C-92-40-36-72 12-56C62-40 92-6 76 30C58 68-70 72-86 14Z" fill="#6fa23a"/><path d="M-30-50C20-66 82-24 76 22C70 44 40 54 20 52C56 20 30-30-30-50Z" fill="#f0b429"/>`,
  lemon: `${leaf(10, -50, -20)}<path d="M-96 6C-84 0-82-50-24-52C34-54 50-8 62 4C46 22 30 58-22 56C-78 54-80 14-96 6Z" fill="#f6cf2e"/><circle cx="58" cy="22" r="42" fill="#f6cf2e"/><circle cx="58" cy="22" r="34" fill="#fff6c7"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M58 18L46-6Q58-14 70-6Z" fill="#f3c21d" transform="rotate(${a} 58 22)"/>`).join("")}`,
  garlic: `<path d="M-30-64C-22-40-84-28-82 18C-80 58-30 60-14 58C6 60 54 54 54 18C54-26-6-36-12-66Z" fill="#f7efe3" stroke="#c9a9b4" stroke-width="5"/><path d="M-22-40C-48-6-48 30-30 56M-18-40C6-8 10 26 2 56" stroke="#c9a9b4" stroke-width="5" fill="none"/><path d="M50 58C34 20 72-6 92 12C108 30 88 60 50 58Z" fill="#fffaf2" stroke="#c9a9b4" stroke-width="5"/>`,
  ginger: `<path d="M-92 28C-100-4-64-14-48-10C-52-44-14-56-2-28C22-50 56-34 46-6C80-18 100 16 76 32C50 46 22 30 10 36C-10 60-78 58-92 28Z" fill="#d9a962"/><path d="M-60 4Q-48 14-52 30M-10-12Q2 0-4 18M42 6Q50 14 46 24" stroke="#a97934" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-30 62C0 40 62 40 96 60C70 76 0 78-30 62Z" fill="#7a4522"/>`,
  pineapple: `<path d="M0-30L-34-78L-10-58L0-90L12-58L36-78Z" fill="#3f7d34"/><ellipse cy="18" rx="50" ry="56" fill="#eda926"/><path d="M-44-8L30 64M-20-30L48 36M44-8L-30 64M20-30L-48 36" stroke="#b86f12" stroke-width="5"/>${leaf(60, 50, -12, 0.6)}`,
  dates: `<g fill="#6b2f17"><ellipse cx="-44" cy="14" rx="46" ry="26" transform="rotate(-18 -44 14)"/><ellipse cx="46" cy="22" rx="46" ry="26" transform="rotate(14 46 22)"/><ellipse cx="4" cy="-22" rx="46" ry="26" transform="rotate(6 4 -22)"/></g><g stroke="#b4673a" stroke-width="5" fill="none" stroke-linecap="round"><path d="M-72 12Q-48-2-22 2M22 12Q46 10 70 24M-24-30Q4-36 30-26"/></g>`,
  fish: `<path d="M-100 0C-60-56 24-52 58-6L100-42C92-14 92 14 100 42L58 10C22 54-60 54-100 0Z" fill="#5d8fa3"/><path d="M-92 8C-56 46 18 46 54 8C18 22-50 24-92 8Z" fill="#dcebed"/><circle cx="-66" cy="-8" r="8" fill="#1d1512"/><path d="M-40-28Q-24 0-40 26" stroke="#33606f" stroke-width="5" fill="none"/>`,
  prawn: `<path d="M-64 40C-92-20-34-70 22-52C76-34 84 24 44 46C58 12 34-12 4-12C-24-12-36 10-24 34Z" fill="#ef7d52"/><path d="M-52-28L-26 0M-12-52L-8-12M36-44L20-8M68-8L38 8" stroke="#b9431f" stroke-width="5"/><path d="M-64 40L-96 58L-60 62L-40 74L-24 34Z" fill="#d9572c"/><path d="M44 46C60 66 88 66 104 52M40 48C50 76 72 84 92 82" stroke="#b9431f" stroke-width="5" fill="none"/><circle cx="52" cy="22" r="6" fill="#1d1512"/>`,
  chicken: `<path d="M34 24L76 48" stroke="#dcc9ae" stroke-width="20" stroke-linecap="round"/><circle cx="84" cy="44" r="13" fill="#dcc9ae"/><circle cx="76" cy="58" r="13" fill="#dcc9ae"/><path d="M-86-10C-84-58-14-72 22-34C50-4 52 22 38 34C12 48-84 48-86-10Z" fill="#c8662b"/><path d="M-62-14C-56-36-28-44-8-34" stroke="#f0a765" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  beef: `<path d="M-90 4C-92-44-30-62 20-50C72-40 98 0 78 32C56 62-84 64-90 4Z" fill="#a8332b"/><path d="M-72 2C-70-32-22-44 18-36C56-28 78 0 64 22C44 46-68 44-72 2Z" fill="#c9483d"/><ellipse cx="26" cy="-2" rx="20" ry="15" fill="#f7e6da"/><path d="M-54 6Q-30-12-10 2M-40 26Q-14 12 10 26" stroke="#f1b9a8" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  mussel: `<path d="M-96 34C-84-28-30-62 8-50C20-20-18 38-96 34Z" fill="#27394d"/><path d="M96 34C84-28 40-62 8-50C-4-20 22 38 96 34Z" fill="#3a526b"/><path d="M78 24C66-14 40-34 18-34C14-12 34 18 78 24Z" fill="#f0a04b"/>`,
};

function contents(id, colors, pieces) {
  const next = random(id);
  const pick = (list) => list[Math.floor(next() * list.length)];
  let svg = `<rect x="262" y="236" width="476" height="690" fill="${colors[0]}"/>`;
  for (let i = 0; i < 520; i += 1) {
    const x = 262 + next() * 476;
    const y = 250 + next() * 670;
    const size = 12 + next() * 26;
    svg += `<rect x="${x}" y="${y}" width="${size * 1.4}" height="${size}" rx="${size / 3}" fill="${pick(colors)}" transform="rotate(${next() * 180} ${x} ${y})"/>`;
  }
  for (let i = 0; i < 85; i += 1) {
    const x = 262 + next() * 476;
    const y = 250 + next() * 670;
    const size = 34 + next() * 26;
    const turn = next() * 180;
    svg += `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="${-size * 0.7}" y="${-size / 2}" width="${size * 1.4}" height="${size}" rx="${size / 3}" fill="${pick(pieces)}" stroke="${colors[0]}" stroke-width="4"/><path d="M${-size * 0.35} ${-size * 0.22}H${size * 0.25}" stroke="#fff" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/></g>`;
  }
  for (let i = 0; i < 170; i += 1) svg += `<circle cx="${262 + next() * 476}" cy="${250 + next() * 670}" r="${3 + next() * 3}" fill="${pick(["#2a1a10", "#f3c65a", "#4c7a2c"])}"/>`;
  return svg;
}

function jar(p) {
  const size = p.name.length > 14 ? 40 : 50;
  return `<g>
  <ellipse cx="500" cy="926" rx="250" ry="20" fill="#000" opacity=".16"/>
  <clipPath id="jar-${p.id}"><path d="M300 232H700C736 250 738 280 738 310V860C738 905 712 926 672 926H328C288 926 262 905 262 860V310C262 280 264 250 300 232Z"/></clipPath>
  <g clip-path="url(#jar-${p.id})">${contents(p.id, p.colors, p.pieces)}
    <rect x="262" y="440" width="476" height="372" fill="#fffaf0"/>
    <path d="M262 440H738V520Q500 566 262 520Z" fill="#c8281e"/><path d="M262 524Q500 570 738 524" fill="none" stroke="#f4b728" stroke-width="7"/>
    <rect x="262" y="794" width="476" height="18" fill="#3f7d34"/>
    <text x="500" y="512" text-anchor="middle" font-family="${ROUND}" font-size="54" fill="#fff">${BRAND}</text>
    <text x="500" y="606" text-anchor="middle" font-family="${ROUND}" font-size="${size}" fill="#1d1512">${p.name}</text>
    <text x="500" y="648" text-anchor="middle" font-family="${MALAYALAM}" font-size="28" fill="#c8281e">${p.ml}</text>
    <g transform="translate(500 730) scale(.7)">${icons[p.icon]}</g>
    <text x="712" y="778" text-anchor="end" font-family="${ROUND}" font-size="22" fill="#1d1512">400 g</text>
    <g transform="translate(286 758)"><rect width="24" height="24" fill="#fff" stroke="${p.veg ? "#2c7a2c" : "#8d3b1f"}" stroke-width="3"/>${p.veg ? `<circle cx="12" cy="12" r="6" fill="#2c7a2c"/>` : `<path d="M12 5L19 18H5Z" fill="#8d3b1f"/>`}</g>
    <rect x="262" y="232" width="60" height="700" fill="#000" opacity=".12"/><rect x="690" y="232" width="48" height="700" fill="#000" opacity=".16"/>
    <rect x="334" y="270" width="22" height="630" rx="11" fill="#fff" opacity=".3"/>
  </g>
  <rect x="286" y="112" width="428" height="128" rx="24" fill="#f7f3ec"/>
  ${Array.from({ length: 26 }, (_, i) => `<rect x="${298 + i * 15.8}" y="136" width="6" height="92" rx="3" fill="#ddd5c8"/>`).join("")}
  <rect x="286" y="112" width="428" height="26" rx="13" fill="#fff"/><rect x="286" y="112" width="428" height="128" rx="24" fill="none" stroke="#d8d0c3" stroke-width="3"/>
  </g>`;
}

const red = ["#a3260f", "#c23a14", "#d9571c", "#8a1d0c"];
const dark = ["#5d1d0f", "#7c2a12", "#97381a", "#48140b"];
const pickles = [
  { id: "cut-mango", name: "Cut Mango", ml: "മാങ്ങാ അച്ചാർ", icon: "mango", veg: true, colors: red, pieces: ["#a9b23c", "#d9a52b", "#e08a1e"] },
  { id: "lemon", name: "Lemon", ml: "നാരങ്ങ അച്ചാർ", icon: "lemon", veg: true, colors: ["#b5510f", "#d27a16", "#e79a25", "#9a3d0c"], pieces: ["#f0c330", "#e2a41f", "#f5d867"] },
  { id: "garlic", name: "Garlic", ml: "വെളുത്തുള്ളി അച്ചാർ", icon: "garlic", veg: true, colors: red, pieces: ["#f0d3a0", "#e7b676", "#f4dfb8"] },
  { id: "tamarind-ginger", name: "Tamarind Ginger", ml: "പുളി ഇഞ്ചി", icon: "ginger", veg: true, colors: dark, pieces: ["#b9772f", "#8d4a1f", "#cf9448"] },
  { id: "pineapple", name: "Pineapple", ml: "പൈനാപ്പിൾ അച്ചാർ", icon: "pineapple", veg: true, colors: ["#b8460e", "#d9701a", "#ea9427", "#983409"], pieces: ["#f5c542", "#eba92c", "#f8d976"] },
  { id: "dates", name: "Dates", ml: "ഈന്തപ്പഴം അച്ചാർ", icon: "dates", veg: true, colors: dark, pieces: ["#5a2410", "#7d3718", "#a3512a"] },
  { id: "fish", name: "Fish", ml: "മീൻ അച്ചാർ", icon: "fish", colors: red, pieces: ["#c9743c", "#b55a28", "#dd9a5f"] },
  { id: "prawn", name: "Prawn", ml: "ചെമ്മീൻ അച്ചാർ", icon: "prawn", colors: red, pieces: ["#ef8a55", "#e06a3a", "#f4a97c"] },
  { id: "chicken", name: "Chicken", ml: "ചിക്കൻ അച്ചാർ", icon: "chicken", colors: ["#93300f", "#b54a17", "#cf6a24", "#7a220b"], pieces: ["#c67a3a", "#a95a26", "#dc9c5c"] },
  { id: "beef", name: "Beef", ml: "ബീഫ് അച്ചാർ", icon: "beef", colors: dark, pieces: ["#6f2d18", "#8a3d22", "#5a2010"] },
  { id: "mussels", name: "Mussels", ml: "കല്ലുമ്മക്കായ അച്ചാർ", icon: "mussel", colors: red, pieces: ["#e7963f", "#cf7427", "#f1b465"] },
];
const by = Object.fromEntries(pickles.map((p) => [p.id, p]));
const place = (id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${jar(by[id])}</g>`;
const rays = (cx, cy, color, n = 36) => Array.from({ length: n }, (_, i) => `<path d="M${cx} ${cy}L${cx - 60} ${cy - 1800}H${cx + 60}Z" fill="${color}" transform="rotate(${(360 / n) * i} ${cx} ${cy})"/>`).join("");
const save = (name, w, h, bg, body, width = 1000) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`))
    .resize({ width }).webp({ quality: 86 }).toFile(path.join(out, `${name}.webp`));

const trio = (a, b, c) => place(a, -60, 190, 0.72) + place(c, 340, 190, 0.72) + place(b, 110, 190, 0.78);
const duo = (a, b) => place(a, -70, 110, 0.82) + place(b, 250, 110, 0.82);
const garnish = chilli(90, 905, -14, 1.2) + leaf(800, 915, -18, 1.3) + leaf(770, 930, 12, 1.1);

await Promise.all([
  ...pickles.map((p) => save(p.id, 1000, 1000, "#ffffff", jar(p))),
  save("combo-veg", 1000, 1000, "#ffffff", trio("lemon", "cut-mango", "garlic")),
  save("combo-seafood", 1000, 1000, "#ffffff", duo("fish", "prawn")),
  save("combo-mixed", 1000, 1000, "#ffffff", trio("chicken", "cut-mango", "prawn")),
  save("category-vegetable", 1000, 1000, "#7fa63f", rays(500, 520, "#8bb34a") + place("cut-mango", 30, 20, 0.94) + garnish),
  save("category-non-vegetarian", 1000, 1000, "#e2562f", rays(500, 520, "#ea6740") + place("prawn", 30, 20, 0.94) + garnish),
  save("category-combos", 1000, 1000, "#f4b728", rays(500, 520, "#f8c74d") + trio("lemon", "cut-mango", "chicken") + garnish),
  save("hero", 1300, 1000, "#f4b728", rays(650, 560, "#f8c74d") + leaf(40, 900, -8, 6, "#3f7d34") + leaf(1260, 900, 188, 6, "#4c8f3f") + place("lemon", 10, 130, 0.8) + place("prawn", 490, 130, 0.8) + place("cut-mango", 170, 10, 0.96) + chilli(120, 930, -12, 1.5) + chilli(1010, 950, -24, 1.4), 1600),
]);
console.log("Wrote artwork to public/pickles");
