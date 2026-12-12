import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { NEWSLETTER_MODULE } from "../../../modules/newsletter"
import type NewsletterModuleService from "../../../modules/newsletter/service"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const svc: NewsletterModuleService = req.scope.resolve(NEWSLETTER_MODULE)
  const email = (req.validatedBody as { email: string }).email.toLowerCase()
  const [existing] = await svc.listSubscribers({ email })
  if (existing) {
    if (existing.unsubscribed_at) await svc.updateSubscribers({ id: existing.id, unsubscribed_at: null, consented_at: new Date() })
    return res.json({ ok: true })
  }
  await svc.createSubscribers({ email, source: "footer", consented_at: new Date() })
  const bus = req.scope.resolve(Modules.EVENT_BUS)
  await bus.emit({ name: "newsletter.subscribed", data: { email } })
  res.status(201).json({ ok: true })
}
