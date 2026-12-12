import { model } from "@medusajs/framework/utils"

// Bannière d'accueil (clé « hero » = grande bannière plein écran).
const Banner = model.define("banner", {
  id: model.id({ prefix: "ban" }).primaryKey(),
  key: model.text().default("hero"),
  eyebrow: model.text().nullable(),
  title: model.text(),
  subtitle: model.text().nullable(),
  image_url: model.text().nullable(),
  cta_label: model.text().nullable(),
  cta_href: model.text().nullable(),
  position: model.number().default(0),
  active: model.boolean().default(true),
})

export default Banner
