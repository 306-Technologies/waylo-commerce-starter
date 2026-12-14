import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminApiComponents, StoreApiComponents } from "@waylo-commerce/types"
import type { ProductListRow } from "../../product-lists/access"

export type ProductList = StoreApiComponents["schemas"]["ProductList"]
export type ProductListDetail = StoreApiComponents["schemas"]["ProductListDetail"]
export type AdminProductList = AdminApiComponents["schemas"]["AdminProductList"]
type ProductListItem = StoreApiComponents["schemas"]["ProductListItem"]

type ItemCountRow = { id: string; list_id: string }
type CustomerRow = { id: string; first_name: string | null; last_name: string | null }
type ItemRow = {
  id: string
  variant_id: string
  product_id: string
  quantity: number | string
  note: string | null
  product_variant: {
    title: string | null
    sku: string | null
    product: { title: string; handle: string | null; thumbnail: string | null; status: string } | null
  } | null
}

const itemCountFields = ["id", "list_id"]
const customerFields = ["id", "first_name", "last_name"]
const itemFields = [
  "id",
  "variant_id",
  "product_id",
  "quantity",
  "note",
  "product_variant.title",
  "product_variant.sku",
  "product_variant.product.title",
  "product_variant.product.handle",
  "product_variant.product.thumbnail",
  "product_variant.product.status",
]

const iso = (value: Date | string) => new Date(value).toISOString()

async function countItems(container: MedusaContainer, rows: ProductListRow[]): Promise<Map<string, number>> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "product_list_item",
    fields: itemCountFields,
    filters: { list_id: rows.map(({ id }) => id) },
  })
  const items: ItemCountRow[] = data
  const counts = new Map<string, number>()
  for (const item of items) {
    counts.set(item.list_id, (counts.get(item.list_id) ?? 0) + 1)
  }
  return counts
}

async function loadOwners(container: MedusaContainer, rows: ProductListRow[]): Promise<Map<string, CustomerRow>> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "customer",
    fields: customerFields,
    filters: { id: [...new Set(rows.map(({ customer_id }) => customer_id))] },
  })
  const customers: CustomerRow[] = data
  return new Map(customers.map((customer) => [customer.id, customer]))
}

function toProductList(
  row: ProductListRow,
  itemCount: number,
  owner: CustomerRow | undefined,
  customerId: string
): ProductList {
  return {
    id: row.id,
    name: row.name,
    shared: row.shared,
    is_owner: row.customer_id === customerId,
    owner: {
      customer_id: row.customer_id,
      first_name: owner?.first_name ?? null,
      last_name: owner?.last_name ?? null,
    },
    company_id: row.company_id,
    item_count: itemCount,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

const toProductListItem = (item: ItemRow): ProductListItem => {
  const variant = item.product_variant
  const product = variant?.product ?? null
  return {
    id: item.id,
    variant_id: item.variant_id,
    product_id: item.product_id,
    product_handle: product?.handle ?? null,
    title: product?.title ?? null,
    variant_title: variant?.title ?? null,
    sku: variant?.sku ?? null,
    thumbnail: product?.thumbnail ?? null,
    quantity: Number(item.quantity),
    note: item.note,
    available: product?.status === "published",
  }
}

export async function listProductListSummaries(
  container: MedusaContainer,
  rows: ProductListRow[],
  customerId: string
): Promise<ProductList[]> {
  if (!rows.length) {
    return []
  }
  const [counts, owners] = await Promise.all([countItems(container, rows), loadOwners(container, rows)])
  return rows.map((row) => toProductList(row, counts.get(row.id) ?? 0, owners.get(row.customer_id), customerId))
}

export async function retrieveProductListSummary(
  container: MedusaContainer,
  row: ProductListRow,
  customerId: string
): Promise<ProductList> {
  const [counts, owners] = await Promise.all([countItems(container, [row]), loadOwners(container, [row])])
  return toProductList(row, counts.get(row.id) ?? 0, owners.get(row.customer_id), customerId)
}

export async function retrieveProductListDetail(
  container: MedusaContainer,
  row: ProductListRow,
  customerId: string
): Promise<ProductListDetail> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data }, owners] = await Promise.all([
    query.graph({
      entity: "product_list_item",
      fields: itemFields,
      filters: { list_id: row.id },
      pagination: { order: { created_at: "ASC" } },
    }),
    loadOwners(container, [row]),
  ])
  const items: ItemRow[] = data
  return {
    ...toProductList(row, items.length, owners.get(row.customer_id), customerId),
    items: items.map(toProductListItem),
  }
}

export async function listAdminProductLists(
  container: MedusaContainer,
  rows: ProductListRow[]
): Promise<AdminProductList[]> {
  if (!rows.length) {
    return []
  }
  const counts = await countItems(container, rows)
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    shared: row.shared,
    company_id: row.company_id,
    item_count: counts.get(row.id) ?? 0,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }))
}
