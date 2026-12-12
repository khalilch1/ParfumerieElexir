// Génère les visuels de démonstration (flacons stylisés) en JPG via sharp.
import sharp from "sharp"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const cat = JSON.parse(fs.readFileSync(path.join(root, "apps/backend/src/scripts/data/catalog.json"), "utf8"))
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
const SERIF = "Georgia, 'Times New Roman', serif"

function bottle({ cx, y, s = 1, liquid, cap = "#0E0E0E", title, brand, shape = 0, light = false }) {
  const w = 260 * s, h = 360 * s
  const x = cx - w / 2
  const r = shape === 1 ? 70 * s : shape === 2 ? 8 * s : 24 * s
  const capW = 90 * s, capH = 110 * s
  const labelTxt = light ? "#F6F0E4" : "#0E0E0E"
  const t = esc(title.toUpperCase())
  const fs1 = Math.min(26, 300 / t.length * 1.2) * s
  return `
  <ellipse cx="${cx}" cy="${y + h + 8 * s}" rx="${w * 0.62}" ry="${14 * s}" fill="#000" opacity="0.13"/>
  <rect x="${cx - capW / 2}" y="${y - capH - 30 * s}" width="${capW}" height="${capH}" rx="${6 * s}" fill="${cap}"/>
  <rect x="${cx - capW / 2}" y="${y - 42 * s}" width="${capW}" height="${4 * s}" fill="#B8975A"/>
  <rect x="${cx - 26 * s}" y="${y - 30 * s}" width="${52 * s}" height="${34 * s}" fill="#B8975A" opacity="0.85"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${liquid}" fill-opacity="0.78" stroke="#ffffff" stroke-opacity="0.65" stroke-width="${3 * s}"/>
  <rect x="${x + 16 * s}" y="${y + 18 * s}" width="${14 * s}" height="${h - 60 * s}" rx="${7 * s}" fill="#fff" opacity="0.4"/>
  <rect x="${cx - 88 * s}" y="${y + h * 0.3}" width="${176 * s}" height="${130 * s}" fill="#FAF7F2" opacity="0.94"/>
  <rect x="${cx - 82 * s}" y="${y + h * 0.3 + 6 * s}" width="${164 * s}" height="${118 * s}" fill="none" stroke="#B8975A" stroke-width="${1.2 * s}"/>
  <text x="${cx}" y="${y + h * 0.3 + 40 * s}" text-anchor="middle" font-family="${SERIF}" font-size="${11 * s}" letter-spacing="${4 * s}" fill="#B8975A">ELIXIR</text>
  <text x="${cx}" y="${y + h * 0.3 + 78 * s}" text-anchor="middle" font-family="${SERIF}" font-size="${fs1}" letter-spacing="${2 * s}" fill="#0E0E0E">${t}</text>
  <text x="${cx}" y="${y + h * 0.3 + 108 * s}" text-anchor="middle" font-family="${SERIF}" font-size="${9 * s}" letter-spacing="${3 * s}" fill="#6b6256">EAU DE PARFUM</text>`
}

async function save(svg, file, w, h, q = 82) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg>`))
    .jpeg({ quality: q, mozjpeg: true }).toFile(file)
}

const out = path.join(root, "apps/backend/static/products")
const W = 1000, H = 1250
let i = 0
for (const p of cat.products) {
  const c = p.colors
  const shape = i++ % 3
  // visuel 1 : packshot
  await save(`
    <defs><radialGradient id="g" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="${c.bg}" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="${c.bg}"/><rect width="${W}" height="${H}" fill="url(#g)"/>
    <rect x="0" y="${H * 0.78}" width="${W}" height="${H * 0.22}" fill="#000" opacity="0.04"/>
    ${p.kind === "gift"
      ? `<rect x="250" y="430" width="500" height="420" fill="#0E0E0E"/><rect x="250" y="430" width="500" height="8" fill="#B8975A"/><rect x="480" y="430" width="40" height="420" fill="#B8975A" opacity="0.9"/>
         <text x="500" y="690" text-anchor="middle" font-family="${SERIF}" font-size="30" letter-spacing="10" fill="#B8975A" transform="translate(0,0)" opacity="0">E</text>
         <text x="500" y="1010" text-anchor="middle" font-family="${SERIF}" font-size="26" letter-spacing="8" fill="#0E0E0E">${esc(p.title.toUpperCase().slice(0, 28))}</text>`
      : bottle({ cx: 500, y: 430, s: 1.55, liquid: c.liquid, title: p.title, brand: p.brand, shape })}
  `, path.join(out, `${p.handle}-1.jpg`), W, H)
  // visuel 2 : ambiance sombre
  await save(`
    <rect width="${W}" height="${H}" fill="#14110d"/>
    <circle cx="500" cy="560" r="360" fill="${c.liquid}" opacity="0.16"/>
    <circle cx="500" cy="560" r="250" fill="none" stroke="#B8975A" stroke-width="1.5" opacity="0.7"/>
    <line x1="120" y1="${H - 140}" x2="${W - 120}" y2="${H - 140}" stroke="#B8975A" stroke-width="1" opacity="0.5"/>
    ${p.kind === "gift"
      ? `<rect x="300" y="470" width="400" height="340" fill="#1d1812" stroke="#B8975A"/><rect x="480" y="470" width="40" height="340" fill="#B8975A"/>`
      : bottle({ cx: 500, y: 470, s: 1.25, liquid: c.liquid, title: p.title, brand: p.brand, shape, cap: "#B8975A", light: false })}
    <text x="500" y="${H - 90}" text-anchor="middle" font-family="${SERIF}" font-size="24" letter-spacing="9" fill="#B8975A">${esc(p.title.toUpperCase().slice(0, 30))}</text>
  `, path.join(out, `${p.handle}-2.jpg`), W, H)
}

// visuels du site
const site = path.join(root, "apps/storefront/public/images")
const gold = "#B8975A"
await save(`
  <rect width="1920" height="1080" fill="#0E0E0E"/>
  <circle cx="1350" cy="520" r="470" fill="${gold}" opacity="0.10"/>
  <circle cx="1350" cy="520" r="330" fill="none" stroke="${gold}" stroke-width="1.5" opacity="0.6"/>
  <circle cx="1350" cy="520" r="400" fill="none" stroke="${gold}" stroke-width="0.8" opacity="0.35"/>
  ${bottle({ cx: 1350, y: 400, s: 1.35, liquid: "#C98A3C", title: "Nuit de Fès", brand: "", shape: 2, cap: gold })}
`, path.join(site, "hero.jpg"), 1920, 1080, 85)
await save(`
  <rect width="1400" height="1000" fill="#E8E2D3"/>
  <rect x="100" y="100" width="1200" height="800" fill="none" stroke="${gold}" stroke-width="1.2"/>
  ${bottle({ cx: 500, y: 330, s: 1.5, liquid: "#B79A6A", title: "Santal Blanc", brand: "", shape: 1 })}
  ${bottle({ cx: 920, y: 400, s: 1.2, liquid: "#E9B7B2", title: "Rose de Damas", brand: "", shape: 0, cap: gold })}
`, path.join(site, "story.jpg"), 1400, 1000)
await save(`
  <rect width="1400" height="1000" fill="#14110d"/>
  <rect x="380" y="380" width="640" height="440" fill="#1d1812" stroke="${gold}"/><rect x="680" y="380" width="40" height="440" fill="${gold}"/>
  <path d="M700 380 q-120 -140 -210 -40 q90 90 210 40 z M700 380 q120 -140 210 -40 q-90 90 -210 40 z" fill="none" stroke="${gold}" stroke-width="5"/>
  <text x="700" y="940" text-anchor="middle" font-family="${SERIF}" font-size="26" letter-spacing="10" fill="${gold}">COFFRETS CADEAUX</text>
`, path.join(site, "gifts.jpg"), 1400, 1000)
for (const [name, f] of Object.entries(cat.families)) {
  const slug = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]+/g, "-").replace(/(^-|-$)/g, "")
  await save(`
    <rect width="800" height="1000" fill="${f.bg}"/>
    <circle cx="400" cy="460" r="250" fill="${f.liquid}" opacity="0.35"/>
    <circle cx="400" cy="460" r="170" fill="none" stroke="${gold}" stroke-width="1.2"/>
    ${bottle({ cx: 400, y: 380, s: 0.9, liquid: f.liquid, title: name.split(" ")[0], brand: "", shape: 0 })}
  `, path.join(site, `family-${slug}.jpg`), 800, 1000)
}
console.log("visuels générés :", cat.products.length * 2, "produits +", 3 + Object.keys(cat.families).length, "site")
