import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CMS_MODULE } from "../../../../../modules/cms"
import type CmsModuleService from "../../../../../modules/cms/service"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const cms: CmsModuleService = req.scope.resolve(CMS_MODULE)
  res.json({ item: await cms.updateContentPages({ id: req.params.id, ...(req.validatedBody as any) }) })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const cms: CmsModuleService = req.scope.resolve(CMS_MODULE)
  await cms.deleteContentPages(req.params.id)
  res.json({ id: req.params.id, deleted: true })
}
