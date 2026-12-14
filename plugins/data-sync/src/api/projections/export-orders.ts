import type { BigNumberValue, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MathBN } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"
import { iso } from "../../data-sync/export-page"

export type ExportOrder = AdminApiComponents["schemas"]["DataSyncExportOrder"]
export type ExportOrderItem = AdminApiComponents["schemas"]["DataSyncExportOrderItem"]
type ExportOrderAddress = ExportOrder["shipping_address"]

type Amount = BigNumberValue | null | undefined

export type OrderItemRow = {
  id: string
  product_id: string | null
  variant_id: string | null
  title: string
  variant_sku: string | null
  quantity: Amount
  unit_price: Amount
  total: Amount
}

type AddressRow = NonNullable<ExportOrderAddress>

type OrderRow = {
  id: string
  created_at: Date | string
  updated_at: Date | string
  display_id: number
  status: string
  email: string | null
  currency_code: string
  customer_id: string | null
  region_id: string | null
  sales_channel_id: string | null
  subtotal: Amount
  discount_total: Amount
  shipping_total: Amount
  tax_total: Amount
  total: Amount
  metadata: ExportOrder["metadata"]
  shipping_address: AddressRow | null
  billing_address: AddressRow | null
  items: OrderItemRow[] | null
  company: { id: string } | null
}

const ADDRESS_FIELDS = [
  "first_name",
  "last_name",
  "company",
  "address_1",
  "address_2",
  "city",
  "province",
  "postal_code",
  "country_code",
  "phone",
] as const

export const ORDER_ITEM_FIELDS = ["id", "product_id", "variant_id", "title", "variant_sku", "quantity", "unit_price", "total"]

export const exportOrderFields = [
  "id",
  "created_at",
  "updated_at",
  "display_id",
  "status",
  "email",
  "currency_code",
  "customer_id",
  "region_id",
  "sales_channel_id",
  "subtotal",
  "discount_total",
  "shipping_total",
  "tax_total",
  "total",
  "metadata",
  "company.id",
  ...ADDRESS_FIELDS.map((field) => `shipping_address.${field}`),
  ...ADDRESS_FIELDS.map((field) => `billing_address.${field}`),
  ...ORDER_ITEM_FIELDS.map((field) => `items.${field}`),
]

export const toAmount = (value: Amount): number =>
  value === null || value === undefined ? 0 : MathBN.convert(value).toNumber()

const toAddress = (row: AddressRow | null): ExportOrderAddress =>
  row && {
    first_name: row.first_name ?? null,
    last_name: row.last_name ?? null,
    company: row.company ?? null,
    address_1: row.address_1 ?? null,
    address_2: row.address_2 ?? null,
    city: row.city ?? null,
    province: row.province ?? null,
    postal_code: row.postal_code ?? null,
    country_code: row.country_code ?? null,
    phone: row.phone ?? null,
  }

export const toOrderItems = (rows: OrderItemRow[] | null): ExportOrderItem[] =>
  (rows ?? []).map((row) => ({
    id: row.id,
    product_id: row.product_id,
    variant_id: row.variant_id,
    title: row.title,
    sku: row.variant_sku,
    quantity: toAmount(row.quantity),
    unit_price: toAmount(row.unit_price),
    total: toAmount(row.total),
  }))

export async function readExportOrders(container: MedusaContainer, ids: string[]): Promise<ExportOrder[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "order", fields: exportOrderFields, filters: { id: ids } })
  const rows: OrderRow[] = data
  return rows.map((row) => ({
    id: row.id,
    deleted: false,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    display_id: row.display_id,
    status: row.status,
    email: row.email,
    currency_code: row.currency_code,
    customer_id: row.customer_id,
    company_id: row.company?.id ?? null,
    region_id: row.region_id,
    sales_channel_id: row.sales_channel_id,
    subtotal: toAmount(row.subtotal),
    discount_total: toAmount(row.discount_total),
    shipping_total: toAmount(row.shipping_total),
    tax_total: toAmount(row.tax_total),
    total: toAmount(row.total),
    metadata: row.metadata,
    shipping_address: toAddress(row.shipping_address),
    billing_address: toAddress(row.billing_address),
    items: toOrderItems(row.items),
  }))
}
