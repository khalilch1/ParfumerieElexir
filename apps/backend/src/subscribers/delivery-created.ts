import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { renderEmail } from "../emails/templates"

// Expédition : e-mail avec numéro de suivi.
export default async function shipmentCreated({ event, container }: SubscriberArgs<{ id: string; no_notification?: boolean }>) {
  try {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "fulfillment",
      fields: ["id", "labels.tracking_number", "labels.tracking_url", "order.id", "order.display_id", "order.email", "order.total", "order.shipping_address.*", "order.shipping_methods.name", "order.items.title", "order.items.variant_title", "order.items.quantity", "order.items.total"],
      filters: { id: event.data.id },
    })
    const f: any = data[0]
    const o = f?.order
    if (!o?.email) return
    const a = o.shipping_address ?? {}
    const r = await renderEmail("shipment-created", {
      display_id: o.display_id, name: a.first_name ?? "", total: Number(o.total),
      items: (o.items ?? []).map((i: any) => ({ title: i.title, variant: i.variant_title, quantity: i.quantity, total: Number(i.total) })),
      shipping: o.shipping_methods?.[0]?.name ?? "", address: [a.address_1, a.postal_code, a.city].filter(Boolean).join(", "), payment: "",
      tracking: f.labels?.[0]?.tracking_number, trackingUrl: f.labels?.[0]?.tracking_url || undefined, storeUrl: process.env.STOREFRONT_URL ?? "",
    })
    await container.resolve(Modules.NOTIFICATION).createNotifications({ to: o.email, channel: "email", template: "shipment-created", data: r })
  } catch (e) {
    console.error("[email] échec expédition:", (e as Error).message)
  }
}
export const config: SubscriberConfig = { event: "shipment.created" }
