import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CMS_MODULE } from "../../../../modules/cms"
import type CmsModuleService from "../../../../modules/cms/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const cms: CmsModuleService = req.scope.resolve(CMS_MODULE)
  const [page] = await cms.listContentPages({ slug: req.params.slug, published: true })
  if (!page) return res.status(404).json({ message: "Page introuvable" })
  res.json({ page })
}
