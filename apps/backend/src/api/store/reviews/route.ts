import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { REVIEW_MODULE } from "../../../modules/review"
import type ReviewModuleService from "../../../modules/review/service"
import { stripHtml } from "../../../lib/rate-limit"

// Avis approuvés (+ note moyenne) — filtrables par produit.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const svc: ReviewModuleService = req.scope.resolve(REVIEW_MODULE)
  const q = req.query as Record<string, string>
  const limit = Math.min(Number(q.limit) || 20, 50)
  const offset = Number(q.offset) || 0
  const filters: Record<string, unknown> = { status: "approved" }
  if (q.product_id) filters.product_id = q.product_id
  if (q.featured === "true") filters.featured = true

  const [reviews, count] = await svc.listAndCountReviews(filters, { take: limit, skip: offset, order: { created_at: "DESC" } })
  const all = q.product_id ? await svc.listReviews({ status: "approved", product_id: q.product_id }, { select: ["rating"] }) : reviews
  const average = all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0

  // Titre du produit (pour l'accueil)
  let titles: Record<string, string> = {}
  if (!q.product_id && reviews.length) {
    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({ entity: "product", fields: ["id", "title"], filters: { id: reviews.map((r) => r.product_id) } })
    titles = Object.fromEntries(data.map((p: any) => [p.id, p.title]))
  }
  res.json({
    reviews: reviews.map((r) => ({
      id: r.id, product_id: r.product_id, rating: r.rating, title: r.title, content: r.content,
      author_name: r.author_name, created_at: r.created_at, product_title: titles[r.product_id],
    })),
    count,
    average: Math.round(average * 10) / 10,
    total: all.length,
  })
}

// Dépôt d'un avis : en attente de modération.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const svc: ReviewModuleService = req.scope.resolve(REVIEW_MODULE)
  const b = req.validatedBody as any
  const review = await svc.createReviews({
    product_id: b.product_id,
    rating: b.rating,
    title: b.title ? stripHtml(b.title) : null,
    content: stripHtml(b.content),
    author_name: stripHtml(b.author_name),
    email: b.email ?? null,
    customer_id: (req as any).auth_context?.actor_id ?? null,
    status: "pending",
  })
  res.status(201).json({ review: { id: review.id, status: review.status }, message: "Merci ! Votre avis sera publié après modération." })
}
