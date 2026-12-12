import { model } from "@medusajs/framework/utils"

const Review = model
  .define("review", {
    id: model.id({ prefix: "rev" }).primaryKey(),
    product_id: model.text(),
    customer_id: model.text().nullable(),
    author_name: model.text(),
    email: model.text().nullable(),
    rating: model.number(),
    title: model.text().nullable(),
    content: model.text(),
    status: model.enum(["pending", "approved", "rejected"]).default("pending"),
    featured: model.boolean().default(false),
  })
  .indexes([{ on: ["product_id", "status"] }])

export default Review
