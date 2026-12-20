// Draws the sample bottle artwork in public/juices. Run: node scripts/generate-juice-art.mjs
// Replace these with real product photos from the admin studio whenever you have them.
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/juices");
const BRAND = "Just Juices";
const ROUND = "'Arial Rounded MT Bold','Arial',sans-serif";

const leaf = (x, y, r, s = 1, c = "#3f8f3a") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C18-26 62-28 92 0C62 24 18 24 0 0Z" fill="${c}"/><path d="M4 0H84" stroke="#fff" stroke-opacity=".35" stroke-width="3"/></g>`;
const slice = (rind, flesh, line, r = 60) => `<circle r="${r}" fill="${rind}"/><circle r="${r * 0.86}" fill="#fff8e6"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0 ${-r * 0.08}L${-r * 0.36} ${-r * 0.64}Q0 ${-r * 0.92} ${r * 0.36} ${-r * 0.64}Z" fill="${flesh}" stroke="${line}" stroke-width="2" stroke-linejoin="round" transform="rotate(${a})"/>`).join("")}`;
const apple = (c, hi) => `<path d="M0-44C-30-66-84-46-80 8C-76 56-36 76 0 60C36 76 76 56 80 8C84-46 30-66 0-44Z" fill="${c}"/><path d="M-56-12C-54-32-40-40-28-38" stroke="${hi}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0-42Q0-66 10-80" stroke="#6b4423" stroke-width="8" fill="none" stroke-linecap="round"/>${leaf(8, -66, -18, 0.6)}`;

// Each icon is drawn around 0,0 in roughly a 200 x 150 box.
const icons = {
  orange: `${leaf(6, -58, -24, 0.7)}<circle cx="-20" r="60" fill="#f58a1f"/><path d="M-62-18A44 44 0 0 1-34-42" stroke="#ffc27a" stroke-width="8" fill="none" stroke-linecap="round"/><g transform="translate(44 22) scale(.82)">${slice("#f58a1f", "#ffa63d", "#f58a1f")}</g>`,
  mango: `${leaf(-14, -52, -24, 0.8)}<path d="M-86 14C-92-40-36-72 12-56C62-40 92-6 76 30C58 68-70 72-86 14Z" fill="#f6a81c"/><path d="M-30-50C20-66 82-24 76 22C70 44 40 54 20 52C56 20 30-30-30-50Z" fill="#ee6f2d"/>`,
  pineapple: `<path d="M0-26L-34-74L-10-54L0-86L12-54L36-74Z" fill="#3f8f3a"/><ellipse cy="22" rx="50" ry="54" fill="#f2b32a"/><path d="M-44-4L30 66M-20-26L48 40M44-4L-30 66M20-26L-48 40" stroke="#c4801a" stroke-width="5"/>`,
  watermelon: `<path d="M-92-30H92C88 34 44 68 0 68C-44 68-88 34-92-30Z" fill="#2f8f4a"/><path d="M-80-30H80C76 24 38 54 0 54C-38 54-76 24-80-30Z" fill="#eaf6d8"/><path d="M-72-30H72C68 16 34 44 0 44C-34 44-68 16-72-30Z" fill="#ec4357"/><g fill="#2b1a17"><ellipse cx="-36" cy="-8" rx="5" ry="8"/><ellipse cx="0" cy="-8" rx="5" ry="8"/><ellipse cx="36" cy="-8" rx="5" ry="8"/><ellipse cx="-18" cy="16" rx="5" ry="8"/><ellipse cx="18" cy="16" rx="5" ry="8"/></g>`,
  pomegranate: `<path d="M-22-54L-30-80L-10-68L0-84L10-68L30-80L22-54Z" fill="#b3223a"/><circle cy="8" r="64" fill="#c42a45"/><path d="M-30-10C-10-36 34-28 40 4C46 36 8 52-18 40C-40 28-42 8-30-10Z" fill="#fbe3cf"/><g fill="#d81f43"><circle cx="-14" cy="-4" r="10"/><circle cx="10" cy="-12" r="10"/><circle cx="28" cy="6" r="10"/><circle cx="4" cy="12" r="10"/><circle cx="-16" cy="20" r="10"/><circle cx="16" cy="30" r="9"/></g>`,
  apple: apple("#d8342f", "#ff9b8f"),
  greenapple: apple("#8cc04a", "#d9f0b0"),
  grape: `<path d="M0-62Q4-80 18-88" stroke="#6b4423" stroke-width="8" fill="none" stroke-linecap="round"/>${leaf(4, -64, 10, 0.7)}<g fill="#6a3a8e">${[[-44, -32], [0, -36], [44, -32], [-23, 0], [23, 0], [0, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26"/>`).join("")}</g><g fill="#b995d6">${[[-52, -42], [-8, -46], [36, -42], [-31, -10], [15, -10], [-8, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join("")}</g>`,
  lime: `<g transform="translate(-18 4)">${slice("#5fa52e", "#b5d95a", "#8cc04a", 62)}</g>${leaf(34, 30, -38, 0.85, "#2f8f4a")}${leaf(34, 34, 12, 0.75, "#46a85c")}`,
  carrot: `${leaf(40, -38, -62, 0.6)}${leaf(44, -32, -20, 0.6)}<path d="M50-34C62-18 54 2 34 12L-84 66C-92 70-94 60-88 54L4-28C20-44 40-46 50-34Z" fill="#f0782a"/><path d="M14-18L28-2M-14 8L-2 20M-42 32L-32 42" stroke="#c4541a" stroke-width="6" stroke-linecap="round"/>`,
  beetroot: `${leaf(0, -34, -118, 0.62)}${leaf(0, -34, -62, 0.62)}<path d="M0-36C44-40 72-6 62 28C52 60 14 60 2 88C-8 60-52 60-62 28C-72-6-44-40 0-36Z" fill="#8f1d4d"/><path d="M-40 0C-36-14-26-20-16-20" stroke="#d66a98" stroke-width="8" fill="none" stroke-linecap="round"/>`,
};

const BODY = "M448 190H552V232C552 268 640 276 652 344V868C652 904 630 926 596 926H404C370 926 348 904 348 868V344C360 276 448 268 448 232Z";

function bottle(p) {
  const size = p.name.length > 11 ? 34 : 42;
  return `<g>
  <ellipse cx="500" cy="926" rx="166" ry="16" fill="#000" opacity=".16"/>
  <clipPath id="b-${p.id}"><path d="${BODY}"/></clipPath>
  <path d="${BODY}" fill="#eef4f2"/>
  <g clip-path="url(#b-${p.id})">
    <rect x="340" y="268" width="320" height="670" fill="${p.juice}"/><ellipse cx="500" cy="268" rx="160" ry="9" fill="${p.light}"/>
    <path d="M340 820Q420 786 500 822T660 820V940H340Z" fill="${p.light}" opacity=".35"/>
    <rect x="340" y="440" width="320" height="350" fill="#fffdf6"/>
    <path d="M340 440H660V514Q500 552 340 514Z" fill="#17663a"/><path d="M340 518Q500 556 660 518" fill="none" stroke="#ffc02e" stroke-width="7"/>
    <rect x="340" y="774" width="320" height="16" fill="${p.juice}"/>
    <text x="500" y="504" text-anchor="middle" font-family="${ROUND}" font-size="42" fill="#fff">${BRAND}</text>
    <text x="500" y="594" text-anchor="middle" font-family="${ROUND}" font-size="${size}" fill="#16241b">${p.name}</text>
    <g transform="translate(500 676) scale(.8)">${icons[p.icon]}</g>
    <text x="636" y="764" text-anchor="end" font-family="${ROUND}" font-size="19" fill="#16241b">250 ml</text>
    <rect x="348" y="180" width="32" height="760" fill="#000" opacity=".1"/><rect x="620" y="180" width="32" height="760" fill="#000" opacity=".13"/>
    <path d="M396 350V900" stroke="#fff" stroke-opacity=".4" stroke-width="16" stroke-linecap="round"/>
  </g>
  <path d="${BODY}" fill="none" stroke="#16241b" stroke-opacity=".14" stroke-width="3"/>
  <rect x="432" y="96" width="136" height="96" rx="16" fill="#17663a"/>
  ${Array.from({ length: 9 }, (_, i) => `<rect x="${444 + i * 13.4}" y="116" width="5" height="68" rx="2" fill="#0f4f2b"/>`).join("")}
  <rect x="432" y="96" width="136" height="20" rx="10" fill="#238a50"/>
  </g>`;
}

const juices = [
  { id: "orange", name: "Orange", icon: "orange", juice: "#f9941e", light: "#ffbc5c" },
  { id: "mango", name: "Mango", icon: "mango", juice: "#f7ad1b", light: "#ffd166" },
  { id: "pineapple", name: "Pineapple", icon: "pineapple", juice: "#f5cf3f", light: "#fbe58a" },
  { id: "watermelon", name: "Watermelon", icon: "watermelon", juice: "#ee5365", light: "#f98f99" },
  { id: "pomegranate", name: "Pomegranate", icon: "pomegranate", juice: "#a8183a", light: "#d24a68" },
  { id: "apple", name: "Apple", icon: "apple", juice: "#d99a3a", light: "#ecc07a" },
  { id: "grape", name: "Grape", icon: "grape", juice: "#5c2a78", light: "#8f5bad" },
  { id: "lime-mint", name: "Lime Mint", icon: "lime", juice: "#b9d65c", light: "#dbeb9c" },
  { id: "carrot-orange", name: "Carrot Orange", icon: "carrot", juice: "#f27a24", light: "#fba764" },
  { id: "beetroot-apple", name: "Beetroot Apple", icon: "beetroot", juice: "#8f1d4d", light: "#bd4f7d" },
  { id: "green-apple-cucumber", name: "Apple Cucumber", icon: "greenapple", juice: "#86b84a", light: "#b5d986" },
];
const by = Object.fromEntries(juices.map((p) => [p.id, p]));
const place = (id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${bottle(by[id])}</g>`;
const fruit = (icon, x, y, s) => `<ellipse cx="${x}" cy="${y + 64 * s}" rx="${76 * s}" ry="${9 * s}" fill="#000" opacity=".14"/><g transform="translate(${x} ${y}) scale(${s})">${icons[icon]}</g>`;
const rays = (cx, cy, color, n = 36) => Array.from({ length: n }, (_, i) => `<path d="M${cx} ${cy}L${cx - 60} ${cy - 1800}H${cx + 60}Z" fill="${color}" transform="rotate(${(360 / n) * i} ${cx} ${cy})"/>`).join("");
const save = (name, w, h, bg, body, width = 1000) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`))
    .resize({ width }).webp({ quality: 86 }).toFile(path.join(out, `${name}.webp`));

const trio = (a, b, c) => place(a, -160, 90, 0.86) + place(c, 300, 90, 0.86) + place(b, 30, 30, 0.94);
const duo = (a, b) => place(a, -110, 60, 0.9) + place(b, 210, 60, 0.9);
const six = (a, b, c) => [a, b, c].map((id, i) => place(id, -150 + i * 250, 60, 0.76)).join("") + [b, c, a].map((id, i) => place(id, -150 + i * 250, 230, 0.76)).join("");

await Promise.all([
  ...juices.map((p) => save(p.id, 1000, 1000, "#ffffff", bottle(p))),
  save("combo-fruit", 1000, 1000, "#ffffff", trio("watermelon", "orange", "pineapple")),
  save("combo-veggie", 1000, 1000, "#ffffff", duo("carrot-orange", "beetroot-apple")),
  save("combo-party", 1000, 1000, "#ffffff", six("mango", "orange", "pineapple")),
  save("category-fruit", 1000, 1000, "#ffc02e", rays(500, 520, "#ffcd58") + place("orange", 20, 10, 0.96) + fruit("orange", 190, 830, 1.3) + fruit("mango", 820, 840, 1.2)),
  save("category-veggie", 1000, 1000, "#9cc95a", rays(500, 520, "#abd470") + place("carrot-orange", 20, 10, 0.96) + fruit("carrot", 190, 830, 1.2) + fruit("beetroot", 820, 820, 1.2)),
  save("category-combos", 1000, 1000, "#f58b6c", rays(500, 520, "#f89d82") + trio("pomegranate", "mango", "lime-mint")),
  save("hero", 1300, 1000, "#ffc02e", rays(650, 560, "#ffcd58") + place("watermelon", -50, 100, 0.88) + place("lime-mint", 470, 100, 0.88) + place("orange", 150, 10, 1) + fruit("watermelon", 170, 850, 1.5) + fruit("orange", 1130, 840, 1.5), 1600),
]);
console.log("Wrote artwork to public/juices");
