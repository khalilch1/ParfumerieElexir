import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { NEWSLETTER_MODULE } from "../../../modules/newsletter"
import type NewsletterModuleService from "../../../modules/newsletter/service"

// Export CSV des abonnés à la newsletter.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const svc: NewsletterModuleService = req.scope.resolve(NEWSLETTER_MODULE)
  const subs = await svc.listSubscribers({}, { order: { created_at: "DESC" } })
  const csv = ["email,source,consented_at,unsubscribed_at", ...subs.map((s) => `${s.email},${s.source},${new Date(s.consented_at).toISOString()},${s.unsubscribed_at ? new Date(s.unsubscribed_at).toISOString() : ""}`)].join("\n")
  res.setHeader("Content-Type", "text/csv; charset=utf-8")
  res.setHeader("Content-Disposition", "attachment; filename=newsletter.csv")
  res.send(csv)
}
