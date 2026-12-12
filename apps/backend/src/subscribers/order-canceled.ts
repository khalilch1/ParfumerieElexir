import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { handle } from "./order-emails"
export default async function (args: SubscriberArgs<{ id: string }>) { await handle(args, "order-canceled") }
export const config: SubscriberConfig = { event: "order.canceled" }
