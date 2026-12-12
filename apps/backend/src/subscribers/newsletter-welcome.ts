import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { Modules } from "@medusajs/framework/utils"
import { renderEmail } from "../emails/templates"

export default async function ({ event, container }: SubscriberArgs<{ email: string }>) {
  try {
    const r = await renderEmail("welcome", { email: event.data.email, storeUrl: `${process.env.STOREFRONT_URL ?? ""}/ma/store` })
    await container.resolve(Modules.NOTIFICATION).createNotifications({ to: event.data.email, channel: "email", template: "welcome", data: r })
  } catch (e) { console.error("[email] échec bienvenue:", (e as Error).message) }
}
export const config: SubscriberConfig = { event: "newsletter.subscribed" }
