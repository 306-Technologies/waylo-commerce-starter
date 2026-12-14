import { MedusaService } from "@medusajs/framework/utils"
import ApplicationDocument from "./models/application-document"
import BusinessApplication from "./models/business-application"
import DocumentRegion from "./models/document-region"
import DocumentRequirement from "./models/document-requirement"

class BusinessApplicationModuleService extends MedusaService({
  DocumentRegion,
  DocumentRequirement,
  BusinessApplication,
  ApplicationDocument,
}) {}

export default BusinessApplicationModuleService
