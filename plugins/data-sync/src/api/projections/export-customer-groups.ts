import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"
import { iso } from "../../data-sync/export-page"
import { referencesByEntity } from "../../data-sync/source-references"

export type ExportCustomerGroup = AdminApiComponents["schemas"]["DataSyncExportCustomerGroup"]

type CustomerGroupRow = {
  id: string
  created_at: Date | string
  updated_at: Date | string
  name: string
  metadata: ExportCustomerGroup["metadata"]
}

export const exportCustomerGroupFields = ["id", "created_at", "updated_at", "name", "metadata"]

export async function readExportCustomerGroups(container: MedusaContainer, ids: string[]): Promise<ExportCustomerGroup[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data }, refs] = await Promise.all([
    query.graph({ entity: "customer_group", fields: exportCustomerGroupFields, filters: { id: ids } }),
    referencesByEntity(container, "customer_group", ids),
  ])
  const rows: CustomerGroupRow[] = data
  return rows.map((row) => ({
    id: row.id,
    deleted: false,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    name: row.name,
    metadata: row.metadata,
    source_references: refs.get(row.id) ?? [],
  }))
}
