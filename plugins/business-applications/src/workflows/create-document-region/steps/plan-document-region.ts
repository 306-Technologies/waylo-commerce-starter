import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { normalizeCountryCode, normalizeProvinceCode } from "../../../business-applications/requirements"
import { documentService } from "../../shared-steps/document-service"

export type CreateDocumentRegionInput = {
  country_code: string
  province_code?: string
}

export type DocumentRegionData = {
  country_code: string
  province_code: string | null
  parent_id: string | null
}

// A state or province hangs off its country's region, which must exist first. One region per country or state.
export const planDocumentRegionStep = createStep(
  "plan-document-region",
  async (input: CreateDocumentRegionInput, { container }) => {
    const service = documentService(container)
    const country_code = normalizeCountryCode(input.country_code)
    const province_code = input.province_code ? normalizeProvinceCode(input.province_code) : null
    const [existing] = await service.listDocumentRegions({ country_code, province_code }, { select: ["id"] })
    if (existing) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `${(province_code ?? country_code).toUpperCase()} already has document requirements`
      )
    }
    if (!province_code) {
      return new StepResponse<DocumentRegionData>({ country_code, province_code, parent_id: null })
    }
    const [country] = await service.listDocumentRegions({ country_code, province_code: null }, { select: ["id"] })
    if (!country) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Add document requirements for ${country_code.toUpperCase()} before its states or provinces`
      )
    }
    return new StepResponse<DocumentRegionData>({ country_code, province_code, parent_id: country.id })
  }
)
