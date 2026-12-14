import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"
import { iso } from "../../data-sync/export-page"

export type ExportInventoryLevel = AdminApiComponents["schemas"]["DataSyncExportInventoryLevel"]

type InventoryLevelRow = {
  id: string
  created_at: Date | string
  updated_at: Date | string
  inventory_item_id: string
  location_id: string
  stocked_quantity: number
  reserved_quantity: number
  incoming_quantity: number
  inventory_item: { sku: string | null; variants: { id: string }[] | null } | null
}

export const exportInventoryLevelFields = [
  "id",
  "created_at",
  "updated_at",
  "inventory_item_id",
  "location_id",
  "stocked_quantity",
  "reserved_quantity",
  "incoming_quantity",
  "inventory_item.sku",
  "inventory_item.variants.id",
]

export async function readExportInventoryLevels(container: MedusaContainer, ids: string[]): Promise<ExportInventoryLevel[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "inventory_level", fields: exportInventoryLevelFields, filters: { id: ids } })
  const rows: InventoryLevelRow[] = data
  return rows.map((row) => ({
    id: row.id,
    deleted: false,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    inventory_item_id: row.inventory_item_id,
    location_id: row.location_id,
    sku: row.inventory_item?.sku ?? null,
    variant_ids: (row.inventory_item?.variants ?? []).map(({ id }) => id),
    stocked_quantity: row.stocked_quantity,
    reserved_quantity: row.reserved_quantity,
    incoming_quantity: row.incoming_quantity,
  }))
}
