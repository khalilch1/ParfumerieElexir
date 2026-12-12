import { model } from "@medusajs/framework/utils"

// Page éditoriale (À propos, FAQ, CGV…) : corps en Markdown.
const ContentPage = model.define("content_page", {
  id: model.id({ prefix: "cpg" }).primaryKey(),
  slug: model.text().unique(),
  title: model.text(),
  body: model.text(),
  meta_description: model.text().nullable(),
  published: model.boolean().default(true),
})

export default ContentPage
