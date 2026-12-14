import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"
import { iso } from "../../data-sync/export-page"
import { referencesByEntity } from "../../data-sync/source-references"

export type ExportProduct = AdminApiComponents["schemas"]["DataSyncExportProduct"]
export type ExportPrice = AdminApiComponents["schemas"]["DataSyncExportPrice"]
type ExportVariant = ExportProduct["variants"][number]

export type PriceRow = {
  id: string
  currency_code: string
  amount: number
  min_quantity: number | null
  max_quantity: number | null
  price_rules: { attribute: string; operator: string; value: string }[] | null
}

type VariantRow = {
  id: string
  title: string
  sku: string | null
  barcode: string | null
  ean: string | null
  upc: string | null
  manage_inventory: boolean
  allow_backorder: boolean
  weight: number | null
  variant_rank: number | null
  metadata: ExportVariant["metadata"]
  options: { id: string; option_id: string | null; value: string }[] | null
  inventory_items: { inventory_item_id: string; required_quantity: number }[] | null
  prices: (PriceRow & { price_list_id: string | null })[] | null
}

type ProductRow = {
  id: string
  created_at: Date | string
  updated_at: Date | string
  title: string
  handle: string
  subtitle: string | null
  description: string | null
  status: ExportProduct["status"]
  thumbnail: string | null
  external_id: string | null
  collection_id: string | null
  type_id: string | null
  discountable: boolean
  weight: number | null
  metadata: ExportProduct["metadata"]
  sales_channels: { id: string }[] | null
  categories: { id: string }[] | null
  options: { id: string; title: string; values: { id: string; value: string }[] | null }[] | null
  variants: VariantRow[] | null
}

export const exportPriceFields = (prefix: string) =>
  ["id", "currency_code", "amount", "min_quantity", "max_quantity", "price_rules.attribute", "price_rules.operator", "price_rules.value"].map(
    (field) => `${prefix}.${field}`,
  )

export const exportProductFields = [
  "id",
  "created_at",
  "updated_at",
  "title",
  "handle",
  "subtitle",
  "description",
  "status",
  "thumbnail",
  "external_id",
  "collection_id",
  "type_id",
  "discountable",
  "weight",
  "metadata",
  "sales_channels.id",
  "categories.id",
  "options.id",
  "options.title",
  "options.values.id",
  "options.values.value",
  "variants.id",
  "variants.title",
  "variants.sku",
  "variants.barcode",
  "variants.ean",
  "variants.upc",
  "variants.manage_inventory",
  "variants.allow_backorder",
  "variants.weight",
  "variants.variant_rank",
  "variants.metadata",
  "variants.options.id",
  "variants.options.option_id",
  "variants.options.value",
  "variants.inventory_items.inventory_item_id",
  "variants.inventory_items.required_quantity",
  ...exportPriceFields("variants.prices"),
  "variants.prices.price_list_id",
]

export const toExportPrice = (row: PriceRow): ExportPrice => ({
  id: row.id,
  currency_code: row.currency_code,
  amount: row.amount,
  min_quantity: row.min_quantity,
  max_quantity: row.max_quantity,
  rules: (row.price_rules ?? []).map(({ attribute, operator, value }) => ({ attribute, operator, value })),
})

export async function readExportProducts(container: MedusaContainer, ids: string[]): Promise<ExportProduct[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "product", fields: exportProductFields, filters: { id: ids } })
  const rows: ProductRow[] = data
  const variantIds = rows.flatMap((row) => (row.variants ?? []).map(({ id }) => id))
  const [productRefs, variantRefs] = await Promise.all([
    referencesByEntity(container, "product", ids),
    referencesByEntity(container, "variant", variantIds),
  ])
  return rows.map((row) => ({
    id: row.id,
    deleted: false,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    title: row.title,
    handle: row.handle,
    subtitle: row.subtitle,
    description: row.description,
    status: row.status,
    thumbnail: row.thumbnail,
    external_id: row.external_id,
    collection_id: row.collection_id,
    type_id: row.type_id,
    discountable: row.discountable,
    weight: row.weight,
    metadata: row.metadata,
    sales_channel_ids: (row.sales_channels ?? []).map(({ id }) => id),
    category_ids: (row.categories ?? []).map(({ id }) => id),
    options: (row.options ?? []).map((option) => ({
      id: option.id,
      title: option.title,
      values: (option.values ?? []).map(({ id, value }) => ({ id, value })),
    })),
    variants: (row.variants ?? []).map((variant) => ({
      id: variant.id,
      title: variant.title,
      sku: variant.sku,
      barcode: variant.barcode,
      ean: variant.ean,
      upc: variant.upc,
      manage_inventory: variant.manage_inventory,
      allow_backorder: variant.allow_backorder,
      weight: variant.weight,
      variant_rank: variant.variant_rank,
      metadata: variant.metadata,
      options: (variant.options ?? []).map(({ id, option_id, value }) => ({ id, option_id, value })),
      inventory_items: (variant.inventory_items ?? []).map(({ inventory_item_id, required_quantity }) => ({
        inventory_item_id,
        required_quantity,
      })),
      prices: (variant.prices ?? []).filter((price) => !price.price_list_id).map(toExportPrice),
      source_references: variantRefs.get(variant.id) ?? [],
    })),
    source_references: productRefs.get(row.id) ?? [],
  }))
}
