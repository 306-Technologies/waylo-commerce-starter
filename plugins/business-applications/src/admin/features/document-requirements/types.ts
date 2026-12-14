import { getFormattedCountry } from "@medusajs/dashboard/lib"
import type { AdminApiComponents } from "@waylo-commerce/types"

type Schemas = AdminApiComponents["schemas"]

export type DocumentRegion = Schemas["DocumentRegion"]
export type DocumentRequirement = Schemas["DocumentRequirement"]
export type CreateDocumentRegion = Schemas["AdminCreateDocumentRegion"]
export type DocumentRequirementFields = Schemas["AdminDocumentRequirementFields"]

export type ListDocumentRegionsQuery = {
  limit?: number
  offset?: number
  parent_id?: string
}

export type ListDocumentRegionsResponse = {
  document_regions: DocumentRegion[]
  count: number
  limit: number
  offset: number
}

export type DocumentRegionResponse = { document_region: DocumentRegion }
export type DocumentRequirementResponse = { document_requirement: DocumentRequirement }

export const isProvince = (region: DocumentRegion): boolean => region.parent_id !== null

export const regionName = (region: Pick<DocumentRegion, "country_code" | "province_code">): string =>
  region.province_code ? region.province_code.toUpperCase() : getFormattedCountry(region.country_code)
