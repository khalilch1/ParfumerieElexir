import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CMS_MODULE } from "../../../modules/cms"
import type CmsModuleService from "../../../modules/cms/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const cms: CmsModuleService = req.scope.resolve(CMS_MODULE)
  const key = (req.query as any).key as string | undefined
  const banners = await cms.listBanners({ active: true, ...(key ? { key } : {}) }, { order: { position: "ASC" } })
  res.json({ banners })
}
