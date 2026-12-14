import type { MedusaContainer } from "@medusajs/framework/types"
import { BUSINESS_APPLICATION_MODULE } from "../../modules/business-application"
import type BusinessApplicationModuleService from "../../modules/business-application/service"

export const documentService = (container: MedusaContainer) =>
  container.resolve<BusinessApplicationModuleService>(BUSINESS_APPLICATION_MODULE)
