import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"
import {
  assemblePage,
  decodeCursor,
  EXPORT_ORDER,
  type ExportKeyRow,
  exportFilters,
  pageKeys,
} from "../../data-sync/export-page"
import { type ExportEntity, ExportEntitySchema, type ExportQuery } from "../../schemas/data-sync"
import { readExportCompanies } from "./export-companies"
import { readExportCustomerGroups } from "./export-customer-groups"
import { readExportCustomers } from "./export-customers"
import { readExportInventoryLevels } from "./export-inventory-levels"
import { readExportOrders } from "./export-orders"
import { readExportPriceLists } from "./export-price-lists"
import { readExportProductCategories } from "./export-product-categories"
import { readExportProducts } from "./export-products"
import { readExportQuotes } from "./export-quotes"

export type ExportPage = AdminApiComponents["schemas"]["DataSyncExportPage"]
type ExportItem = Exclude<ExportPage["items"][number], { deleted: true }>

type ExportReader = {
  entity: string
  read: (container: MedusaContainer, ids: string[]) => Promise<ExportItem[]>
  filters?: object
}

const READERS: Record<ExportEntity, ExportReader> = {
  products: { entity: "product", read: readExportProducts },
  "product-categories": { entity: "product_category", read: readExportProductCategories },
  "price-lists": { entity: "price_list", read: readExportPriceLists },
  "customer-groups": { entity: "customer_group", read: readExportCustomerGroups },
  customers: { entity: "customer", read: readExportCustomers },
  "inventory-levels": { entity: "inventory_level", read: readExportInventoryLevels },
  companies: { entity: "company", read: readExportCompanies },
  orders: { entity: "order", read: readExportOrders, filters: { is_draft_order: false } },
  quotes: { entity: "quote", read: readExportQuotes },
}

export async function readExportPage(
  container: MedusaContainer,
  entityParam: string | undefined,
  { updated_after, cursor, limit }: ExportQuery,
): Promise<ExportPage> {
  const entity = ExportEntitySchema.safeParse(entityParam)
  if (!entity.success) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `No export for ${entityParam}`)
  }
  const reader = READERS[entity.data]
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: reader.entity,
    fields: ["id", "updated_at", "deleted_at"],
    filters: exportFilters(cursor ? decodeCursor(cursor) : null, updated_after ?? null, reader.filters),
    pagination: { take: limit + 1, order: EXPORT_ORDER },
    withDeleted: true,
  })
  const rows: ExportKeyRow[] = data
  const page = pageKeys(rows, limit)
  const liveIds = page.keys.filter(({ deleted_at }) => !deleted_at).map(({ id }) => id)
  const live = liveIds.length ? await reader.read(container, liveIds) : []
  return {
    entity: entity.data,
    items: assemblePage(page.keys, live),
    limit,
    next_cursor: page.next_cursor,
    has_more: page.has_more,
  }
}
