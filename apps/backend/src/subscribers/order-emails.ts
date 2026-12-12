import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { renderEmail, type OrderEmail } from "../emails/templates"

const STOREFRONT = process.env.STOREFRONT_URL ?? "http://localhost:8000"

async function build(container: SubscriberArgs<any>["container"], id: string, extra: Partial<OrderEmail> = {}) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "order",
    fields: ["id", "display_id", "email", "total", "metadata", "items.title", "items.variant_title", "items.quantity", "items.total", "shipping_address.*", "shipping_methods.name", "payment_collections.payments.provider_id"],
    filters: { id },
  })
  const o: any = data[0]
  if (!o?.email) return null
  const a = o.shipping_address ?? {}
  const provider = o.payment_collections?.[0]?.payments?.[0]?.provider_id ?? ""
  const email: OrderEmail = {
    display_id: o.display_id, name: a.first_name ?? "", total: Number(o.total),
    items: (o.items ?? []).map((i: any) => ({ title: i.title, variant: i.variant_title, quantity: i.quantity, total: Number(i.total) })),
    shipping: o.shipping_methods?.[0]?.name ?? "", address: [a.address_1, a.postal_code, a.city].filter(Boolean).join(", "),
    payment: provider.includes("system_default") ? "Paiement à la livraison" : "Carte bancaire",
    gift_message: o.metadata?.gift_message, storeUrl: `${STOREFRONT}/ma/account/orders`, ...extra,
  }
  return { to: o.email as string, email }
}

async function send(container: SubscriberArgs<any>["container"], to: string, template: string, subject: string, html: string) {
  const notif = container.resolve(Modules.NOTIFICATION)
  await notif.createNotifications({ to, channel: "email", template, data: { subject, html } })
}

export async function handle(args: SubscriberArgs<{ id: string }>, key: "order-placed" | "order-canceled" | "order-delivered") {
  try {
    const b = await build(args.container, args.event.data.id)
    if (!b) return
    const r = await renderEmail(key, b.email)
    await send(args.container, b.to, key, r.subject, r.html)
  } catch (e) {
    console.error(`[email] échec ${key}:`, (e as Error).message)
  }
}

export default async function orderPlaced(args: SubscriberArgs<{ id: string }>) { await handle(args, "order-placed") }
export const config: SubscriberConfig = { event: "order.placed" }
