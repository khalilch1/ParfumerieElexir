import { model } from "@medusajs/framework/utils"

const Subscriber = model.define("newsletter_subscriber", {
  id: model.id({ prefix: "nls" }).primaryKey(),
  email: model.text().unique(),
  source: model.text().default("footer"),
  consented_at: model.dateTime(),
  unsubscribed_at: model.dateTime().nullable(),
})

export default Subscriber
