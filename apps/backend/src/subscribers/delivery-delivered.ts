import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { handle } from "./order-emails"

export default async function (args: SubscriberArgs<{ id: string }>) {
  const query = args.container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "fulfillment", fields: ["order.id"], filters: { id: args.event.data.id } })
  const orderId = (data[0] as any)?.order?.id
  if (orderId) await handle({ ...args, event: { ...args.event, data: { id: orderId } } }, "order-delivered")
}
export const config: SubscriberConfig = { event: "delivery.created" }
