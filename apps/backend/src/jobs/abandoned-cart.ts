import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { renderEmail } from "../emails/templates"

// Relance des paniers abandonnés (1 h à 48 h, e-mail connu, une seule relance).
export default async function abandonedCarts(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const cartModule = container.resolve(Modules.CART)
  const now = Date.now()
  const { data } = await query.graph({
    entity: "cart",
    fields: ["id", "email", "updated_at", "completed_at", "metadata", "shipping_address.first_name", "items.title", "items.variant_title", "items.quantity", "items.total"],
    filters: { completed_at: null, updated_at: { $lt: new Date(now - 3600_000).toISOString(), $gt: new Date(now - 48 * 3600_000).toISOString() } } as any,
  })
  for (const c of data as any[]) {
    if (!c.email || !c.items?.length || c.metadata?.recovery_sent) continue
    try {
      const r = await renderEmail("abandoned-cart", {
        name: c.shipping_address?.first_name,
        items: c.items.map((i: any) => ({ title: i.title, variant: i.variant_title, quantity: i.quantity, total: Number(i.total) })),
        cartUrl: `${process.env.STOREFRONT_URL ?? ""}/ma/cart`,
      })
      await container.resolve(Modules.NOTIFICATION).createNotifications({ to: c.email, channel: "email", template: "abandoned-cart", data: r })
      await cartModule.updateCarts(c.id, { metadata: { ...(c.metadata ?? {}), recovery_sent: new Date().toISOString() } })
    } catch (e) { console.error("[email] relance panier:", (e as Error).message) }
  }
}
export const config = { name: "abandoned-cart-recovery", schedule: "*/30 * * * *" }
