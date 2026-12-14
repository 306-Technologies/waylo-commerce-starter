import type { MedusaContainer } from "@medusajs/framework/types"
import { BUSINESS_APPLICATION_MODULE } from "../modules/business-application"
import type BusinessApplicationModuleService from "../modules/business-application/service"
import { mergeRequirements, normalizeCountryCode, normalizeProvinceCode, type RequirementFields } from "./requirements"

const ownRequirements = async (
  container: MedusaContainer,
  filters: { country_code: string; province_code: string | null }
): Promise<RequirementFields[]> => {
  const service = container.resolve<BusinessApplicationModuleService>(BUSINESS_APPLICATION_MODULE)
  const [row] = await service.listDocumentRegions(filters, { relations: ["requirements"] })
  return row?.requirements ?? []
}

export async function loadApplicantRequirements(
  container: MedusaContainer,
  location: { country_code: string; province_code?: string | null }
): Promise<RequirementFields[]> {
  const country_code = normalizeCountryCode(location.country_code)
  const country = await ownRequirements(container, { country_code, province_code: null })
  const province = location.province_code
    ? await ownRequirements(container, { country_code, province_code: normalizeProvinceCode(location.province_code) })
    : []
  return mergeRequirements(country, province)
}
