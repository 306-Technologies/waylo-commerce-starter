import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"
import { iso, isoOrNull } from "../../data-sync/export-page"
import { exportPriceFields, type PriceRow, toExportPrice } from "./export-products"

export type ExportPriceList = AdminApiComponents["schemas"]["DataSyncExportPriceList"]

type PriceListRow = {
  id: string
  created_at: Date | string
  updated_at: Date | string
  title: string
  description: string
  status: ExportPriceList["status"]
  type: ExportPriceList["type"]
  starts_at: Date | string | null
  ends_at: Date | string | null
  price_list_rules: { attribute: string; value: unknown }[] | null
  prices: (PriceRow & { price_set_id: string })[] | null
}

type VariantPriceSetRow = { variant_id: string; price_set_id: string }

export const exportPriceListFields = [
  "id",
  "created_at",
  "updated_at",
  "title",
  "description",
  "status",
  "type",
  "starts_at",
  "ends_at",
  "price_list_rules.attribute",
  "price_list_rules.value",
  ...exportPriceFields("prices"),
  "prices.price_set_id",
]

export async function readExportPriceLists(container: MedusaContainer, ids: string[]): Promise<ExportPriceList[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "price_list", fields: exportPriceListFields, filters: { id: ids } })
  const rows: PriceListRow[] = data
  const priceSetIds = [...new Set(rows.flatMap((row) => (row.prices ?? []).map(({ price_set_id }) => price_set_id)))]
  const { data: links } = priceSetIds.length
    ? await query.graph({
        entity: "product_variant_price_set",
        fields: ["variant_id", "price_set_id"],
        filters: { price_set_id: priceSetIds },
      })
    : { data: [] }
  const linkRows: VariantPriceSetRow[] = links
  const variantBySet = new Map(linkRows.map(({ price_set_id, variant_id }) => [price_set_id, variant_id]))
  return rows.map((row) => ({
    id: row.id,
    deleted: false,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    title: row.title,
    description: row.description,
    status: row.status,
    type: row.type,
    starts_at: isoOrNull(row.starts_at),
    ends_at: isoOrNull(row.ends_at),
    rules: (row.price_list_rules ?? []).map(({ attribute, value }) => ({ attribute, value })),
    prices: (row.prices ?? []).map((price) => ({
      ...toExportPrice(price),
      variant_id: variantBySet.get(price.price_set_id) ?? null,
    })),
  }))
}
