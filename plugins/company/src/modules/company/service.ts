import { MedusaService } from "@medusajs/framework/utils"
import {
  Company,
  CompanyAddress,
  CompanyCredit,
  CompanyInvite,
  Employee,
  NetTermsOrder,
  SalesRepAssignment,
  SalesRepOrder,
  SpendingLimit,
} from "./models"

class CompanyModuleService extends MedusaService({
  Company,
  CompanyAddress,
  CompanyCredit,
  CompanyInvite,
  Employee,
  NetTermsOrder,
  SalesRepAssignment,
  SalesRepOrder,
  SpendingLimit,
}) {}

export default CompanyModuleService
