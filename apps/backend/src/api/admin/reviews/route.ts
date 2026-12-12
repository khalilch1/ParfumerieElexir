import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { REVIEW_MODULE } from "../../../modules/review"
import type ReviewModuleService from "../../../modules/review/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const svc: ReviewModuleService = req.scope.resolve(REVIEW_MODULE)
  const q = req.query as Record<string, string>
  const filters: Record<string, unknown> = {}
  if (q.status) filters.status = q.status
  const [reviews, count] = await svc.listAndCountReviews(filters, {
    take: Math.min(Number(q.limit) || 50, 200), skip: Number(q.offset) || 0, order: { created_at: "DESC" },
  })
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const ids = [...new Set(reviews.map((r) => r.product_id))]
  const { data } = ids.length ? await query.graph({ entity: "product", fields: ["id", "title"], filters: { id: ids } }) : { data: [] }
  const titles = Object.fromEntries((data as any[]).map((p) => [p.id, p.title]))
  res.json({ reviews: reviews.map((r) => ({ ...r, product_title: titles[r.product_id] })), count })
}
