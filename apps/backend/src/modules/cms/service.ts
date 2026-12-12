import { MedusaService } from "@medusajs/framework/utils"
import ContentPage from "./models/content-page"
import Banner from "./models/banner"

class CmsModuleService extends MedusaService({ ContentPage, Banner }) {}

export default CmsModuleService
