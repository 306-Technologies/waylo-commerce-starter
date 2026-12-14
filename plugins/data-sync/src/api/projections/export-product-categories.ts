import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"
import { iso } from "../../data-sync/export-page"

export type ExportProductCategory = AdminApiComponents["schemas"]["DataSyncExportProductCategory"]

type ProductCategoryRow = Omit<ExportProductCategory, "deleted" | "created_at" | "updated_at"> & {
  created_at: Date | string
  updated_at: Date | string
}

export const exportProductCategoryFields = [
  "id",
  "created_at",
  "updated_at",
  "name",
  "handle",
  "description",
  "parent_category_id",
  "is_active",
  "is_internal",
  "rank",
  "metadata",
]

export async function readExportProductCategories(container: MedusaContainer, ids: string[]): Promise<ExportProductCategory[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "product_category", fields: exportProductCategoryFields, filters: { id: ids } })
  const rows: ProductCategoryRow[] = data
  return rows.map((row) => ({
    id: row.id,
    deleted: false,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    name: row.name,
    handle: row.handle,
    description: row.description,
    parent_category_id: row.parent_category_id,
    is_active: row.is_active,
    is_internal: row.is_internal,
    rank: row.rank,
    metadata: row.metadata,
  }))
}
