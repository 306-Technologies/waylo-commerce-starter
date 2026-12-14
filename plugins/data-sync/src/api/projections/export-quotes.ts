import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"
import { iso, isoOrNull } from "../../data-sync/export-page"
import { ORDER_ITEM_FIELDS, type OrderItemRow, toAmount, toOrderItems } from "./export-orders"

export type ExportQuote = AdminApiComponents["schemas"]["DataSyncExportQuote"]

type QuoteRow = {
  id: string
  created_at: Date | string
  updated_at: Date | string
  status: ExportQuote["status"]
  company_id: string
  customer_id: string
  draft_order_id: string
  expires_at: Date | string | null
  accepted_at: Date | string | null
  draft_order: {
    currency_code: string
    total: Parameters<typeof toAmount>[0]
    items: OrderItemRow[] | null
  } | null
}

// Read by entity name only: quotes belong to the quote plugin, which data-sync doesn't import.
export const exportQuoteFields = [
  "id",
  "created_at",
  "updated_at",
  "status",
  "company_id",
  "customer_id",
  "draft_order_id",
  "expires_at",
  "accepted_at",
  "draft_order.currency_code",
  "draft_order.total",
  ...ORDER_ITEM_FIELDS.map((field) => `draft_order.items.${field}`),
]

export async function readExportQuotes(container: MedusaContainer, ids: string[]): Promise<ExportQuote[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "quote", fields: exportQuoteFields, filters: { id: ids } })
  const rows: QuoteRow[] = data
  return rows.map((row) => ({
    id: row.id,
    deleted: false,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    status: row.status,
    company_id: row.company_id,
    customer_id: row.customer_id,
    draft_order_id: row.draft_order_id,
    expires_at: isoOrNull(row.expires_at),
    accepted_at: isoOrNull(row.accepted_at),
    currency_code: row.draft_order?.currency_code ?? null,
    total: row.draft_order ? toAmount(row.draft_order.total) : null,
    items: toOrderItems(row.draft_order?.items ?? null),
  }))
}
