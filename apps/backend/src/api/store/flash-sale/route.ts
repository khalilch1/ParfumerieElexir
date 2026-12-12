import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// Vente flash active (campagne « VENTE-FLASH ») pour le compte à rebours de la vitrine.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "campaign",
    fields: ["id", "name", "description", "starts_at", "ends_at", "promotions.code", "promotions.status", "promotions.application_method.value"],
    filters: { campaign_identifier: "VENTE-FLASH" },
  })
  const c: any = data[0]
  const now = Date.now()
  if (!c || !c.ends_at || new Date(c.ends_at).getTime() < now || (c.starts_at && new Date(c.starts_at).getTime() > now)) {
    return res.json({ flash: null })
  }
  const promo = (c.promotions ?? []).find((p: any) => p.status === "active")
  if (!promo) return res.json({ flash: null })
  res.json({
    flash: {
      name: c.name, description: c.description, ends_at: c.ends_at,
      percent: promo.application_method?.value ?? 0, collection_handle: "ventes-flash",
    },
  })
}
