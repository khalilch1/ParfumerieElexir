import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// Indicateurs du tableau de bord : CA, commandes, panier moyen, meilleures ventes, stock bas.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const days = [7, 30, 90].includes(Number((req.query as any).days)) ? Number((req.query as any).days) : 30
  const since = new Date(Date.now() - days * 864e5)
  since.setHours(0, 0, 0, 0)

  const { data: orders } = await query.graph({
    entity: "order",
    fields: ["id", "total", "status", "created_at", "currency_code", "items.product_id", "items.title", "items.quantity", "items.unit_price"],
    filters: { created_at: { $gte: since.toISOString() } } as any,
    pagination: { take: 5000 },
  })
  const valid = (orders as any[]).filter((o) => o.status !== "canceled")
  const revenue = valid.reduce((s, o) => s + Number(o.total ?? 0), 0)

  const byDay = new Map<string, { revenue: number; orders: number }>()
  for (let i = 0; i < days; i++) {
    const d = new Date(since.getTime() + i * 864e5).toISOString().slice(0, 10)
    byDay.set(d, { revenue: 0, orders: 0 })
  }
  const top = new Map<string, { title: string; quantity: number; revenue: number }>()
  for (const o of valid) {
    const k = new Date(o.created_at).toISOString().slice(0, 10)
    const e = byDay.get(k)
    if (e) { e.revenue += Number(o.total ?? 0); e.orders++ }
    for (const it of o.items ?? []) {
      const id = it.product_id ?? it.title
      const t = top.get(id) ?? { title: it.title, quantity: 0, revenue: 0 }
      t.quantity += Number(it.quantity); t.revenue += Number(it.quantity) * Number(it.unit_price ?? 0)
      top.set(id, t)
    }
  }

  const { data: levels } = await query.graph({
    entity: "inventory_level",
    fields: ["id", "stocked_quantity", "reserved_quantity", "inventory_item.sku", "inventory_item.title"],
    pagination: { take: 2000 },
  })
  const THRESHOLD = 5
  const lowStock = (levels as any[])
    .map((l) => ({ sku: l.inventory_item?.sku, title: l.inventory_item?.title, available: Number(l.stocked_quantity) - Number(l.reserved_quantity) }))
    .filter((l) => l.available <= THRESHOLD)
    .sort((a, b) => a.available - b.available)
    .slice(0, 12)

  res.json({
    days, currency: "mad", revenue, orders: valid.length,
    average_basket: valid.length ? revenue / valid.length : 0,
    series: [...byDay.entries()].map(([date, v]) => ({ date, ...v })),
    top_products: [...top.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5),
    low_stock: lowStock, low_stock_threshold: THRESHOLD,
  })
}
