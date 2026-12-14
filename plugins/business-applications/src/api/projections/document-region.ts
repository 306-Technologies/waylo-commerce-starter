import type { MedusaContainer } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
import type { AdminApiComponents, StoreApiComponents } from "@waylo-commerce/types"
import { loadApplicantRequirements } from "../../business-applications/load-requirements"
import { BUSINESS_APPLICATION_MODULE } from "../../modules/business-application"
import type BusinessApplicationModuleService from "../../modules/business-application/service"

export type DocumentRegion = AdminApiComponents["schemas"]["DocumentRegion"]
export type DocumentRequirement = AdminApiComponents["schemas"]["DocumentRequirement"]
export type StoreDocumentRequirement = StoreApiComponents["schemas"]["StoreDocumentRequirement"]

type RequirementRow = {
  id: string
  code: string
  name: string
  needs_back: boolean
  is_required: boolean
  document_region_id: string
  created_at: Date | string
  updated_at: Date | string
}

type RegionRow = {
  id: string
  country_code: string
  province_code: string | null
  parent_id: string | null
  requirements?: RequirementRow[]
  created_at: Date | string
  updated_at: Date | string
}

const service = (container: MedusaContainer) =>
  container.resolve<BusinessApplicationModuleService>(BUSINESS_APPLICATION_MODULE)

const toRequirement = (row: RequirementRow): DocumentRequirement => ({
  id: row.id,
  document_region_id: row.document_region_id,
  code: row.code,
  name: row.name,
  needs_back: row.needs_back,
  is_required: row.is_required,
  created_at: new Date(row.created_at).toISOString(),
  updated_at: new Date(row.updated_at).toISOString(),
})

const toRegion = (row: RegionRow): DocumentRegion => ({
  id: row.id,
  country_code: row.country_code,
  province_code: row.province_code,
  parent_id: row.parent_id,
  requirements: (row.requirements ?? []).map(toRequirement).sort((a, b) => a.name.localeCompare(b.name)),
  created_at: new Date(row.created_at).toISOString(),
  updated_at: new Date(row.updated_at).toISOString(),
})

export async function listDocumentRegions(
  container: MedusaContainer,
  filters: { parent_id?: string },
  pagination: { skip: number; take?: number }
): Promise<{ document_regions: DocumentRegion[]; count: number }> {
  const [rows, count] = await service(container).listAndCountDocumentRegions(
    { parent_id: filters.parent_id ?? null },
    {
      relations: ["requirements"],
      order: { country_code: "ASC", province_code: "ASC" },
      skip: pagination.skip,
      take: pagination.take,
    }
  )
  return { document_regions: rows.map(toRegion), count }
}

export async function retrieveDocumentRegion(container: MedusaContainer, id: string): Promise<DocumentRegion> {
  const [row] = await service(container).listDocumentRegions({ id }, { relations: ["requirements"] })
  if (!row) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Document region with id ${id} was not found`)
  }
  return toRegion(row)
}

export async function retrieveDocumentRequirement(container: MedusaContainer, id: string): Promise<DocumentRequirement> {
  const [row] = await service(container).listDocumentRequirements({ id })
  if (!row) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Document requirement with id ${id} was not found`)
  }
  return toRequirement(row)
}

export async function listApplicantRequirements(
  container: MedusaContainer,
  location: { country_code: string; province_code?: string }
): Promise<StoreDocumentRequirement[]> {
  return loadApplicantRequirements(container, location)
}
