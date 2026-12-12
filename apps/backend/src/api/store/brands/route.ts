import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// Marques = types de produit (Paramètres → Types de produit dans l'admin).
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "product",
    fields: ["id", "type.id", "type.value"],
    filters: { status: "published" },
  })
  const map = new Map<string, { id: string; name: string; count: number; handle: string }>()
  for (const p of data as any[]) {
    if (!p.type) continue
    const cur = map.get(p.type.id) ?? {
      id: p.type.id, name: p.type.value, count: 0,
      handle: p.type.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    }
    cur.count++
    map.set(p.type.id, cur)
  }
  res.json({ brands: [...map.values()].sort((a, b) => a.name.localeCompare(b.name, "fr")) })
}
