// Traduit en français les libellés de la vitrine (remplacements exacts, idempotent).
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dict = JSON.parse(fs.readFileSync(path.join(root, "tools/i18n-fr.json"), "utf8"))
const base = path.join(root, "apps/storefront/src")
const files = []
;(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/ucp/.test(p)) walk(p) } else if (/\.(tsx|ts)$/.test(e.name) && !/lib[\\/](util|ucp)/.test(p)) files.push(p) } })(base)
let total = 0
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
for (const f of files) {
  let s = fs.readFileSync(f, "utf8"), n = 0
  for (const [en, fr] of Object.entries(dict)) {
    const e = esc(en)
    const frx = fr.replace(/'/g, "&apos;")
    // texte JSX (ligne seule ou entre balises)
    s = s.replace(new RegExp(`(>\\s*)${e}(\\s*<)`, "g"), (_, a, b) => { n++; return a + frx + b })
    s = s.replace(new RegExp(`(^[ \\t]+)${e}([ \\t]*)$`, "gm"), (_, a, b) => { n++; return a + frx + b })
    // chaînes entre guillemets
    s = s.replace(new RegExp(`(["'\`])${e}\\1`, "g"), (_, q) => { n++; return q === "'" ? `"${fr.replace(/"/g, '\\"')}"` : q + fr + q })
  }
  if (n) { fs.writeFileSync(f, s); total += n }
}
console.log("remplacements :", total)
