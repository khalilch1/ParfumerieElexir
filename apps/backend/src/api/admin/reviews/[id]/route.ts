import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { REVIEW_MODULE } from "../../../../modules/review"
import type ReviewModuleService from "../../../../modules/review/service"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const svc: ReviewModuleService = req.scope.resolve(REVIEW_MODULE)
  const review = await svc.updateReviews({ id: req.params.id, ...(req.validatedBody as object) })
  res.json({ review })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const svc: ReviewModuleService = req.scope.resolve(REVIEW_MODULE)
  await svc.deleteReviews(req.params.id)
  res.json({ id: req.params.id, deleted: true })
}
