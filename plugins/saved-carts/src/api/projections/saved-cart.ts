import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminApiComponents, StoreApiComponents } from "@waylo-commerce/types"
import { savedCartNotFound, type SavedCartRow } from "../../saved-carts/access"

export type SavedCart = StoreApiComponents["schemas"]["SavedCart"]
export type SavedCartDetail = StoreApiComponents["schemas"]["SavedCartDetail"]
export type AdminSavedCart = AdminApiComponents["schemas"]["AdminSavedCart"]
export type AdminSavedCartDetail = AdminApiComponents["schemas"]["AdminSavedCartDetail"]
type AdminSavedCartItem = AdminApiComponents["schemas"]["AdminSavedCartItem"]
type SavedCartItem = StoreApiComponents["schemas"]["SavedCartItem"]

type CartItemRow = {
  id: string
  product_id?: string | null
  variant_id: string | null
  variant_sku: string | null
  product_handle?: string | null
  title: string
  product_title: string | null
  variant_title: string | null
  thumbnail: string | null
  quantity: number | string
  unit_price: number | string
}
type CartRow = { id: string; currency_code: string; completed_at: Date | string | null; items: CartItemRow[] | null }
type CustomerRow = { id: string; first_name: string | null; last_name: string | null; email: string | null }

const summaryFields = ["id", "currency_code", "completed_at", "items.id", "items.quantity"]
const detailFields = [
  ...summaryFields,
  "items.variant_id",
  "items.variant_sku",
  "items.product_handle",
  "items.title",
  "items.product_title",
  "items.variant_title",
  "items.thumbnail",
  "items.unit_price",
]

const iso = (value: Date | string) => new Date(value).toISOString()

async function loadCarts(container: MedusaContainer, rows: SavedCartRow[], fields: string[]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data: carts }, { data: customers }] = await Promise.all([
    query.graph({ entity: "cart", fields, filters: { id: rows.map(({ cart_id }) => cart_id) } }),
    query.graph({
      entity: "customer",
      fields: ["id", "first_name", "last_name", "email"],
      filters: { id: [...new Set(rows.map(({ customer_id }) => customer_id))] },
    }),
  ])
  const cartRows: CartRow[] = carts
  const customerRows: CustomerRow[] = customers
  return {
    carts: new Map(cartRows.map((cart) => [cart.id, cart])),
    customers: new Map(customerRows.map((customer) => [customer.id, customer])),
  }
}

function toSavedCart(row: SavedCartRow, cart: CartRow, owner: CustomerRow | undefined, customerId: string): SavedCart {
  const items = cart.items ?? []
  return {
    id: row.id,
    cart_id: row.cart_id,
    name: row.name,
    shared: row.shared,
    is_owner: row.customer_id === customerId,
    owner: {
      customer_id: row.customer_id,
      first_name: owner?.first_name ?? null,
      last_name: owner?.last_name ?? null,
    },
    company_id: row.company_id,
    currency_code: cart.currency_code,
    line_count: items.length,
    item_count: items.reduce((sum, item) => sum + Number(item.quantity), 0),
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

const toItem = (item: CartItemRow): SavedCartItem => ({
  id: item.id,
  variant_id: item.variant_id,
  product_handle: item.product_handle ?? null,
  sku: item.variant_sku,
  title: item.product_title ?? item.title,
  variant_title: item.variant_title,
  thumbnail: item.thumbnail,
  quantity: Number(item.quantity),
  unit_price: Number(item.unit_price),
})

// Carts that were checked out drop out of the list.
export async function listSavedCartSummaries(
  container: MedusaContainer,
  rows: SavedCartRow[],
  customerId: string
): Promise<SavedCart[]> {
  if (!rows.length) {
    return []
  }
  const { carts, customers } = await loadCarts(container, rows, summaryFields)
  return rows.flatMap((row) => {
    const cart = carts.get(row.cart_id)
    return cart && !cart.completed_at ? [toSavedCart(row, cart, customers.get(row.customer_id), customerId)] : []
  })
}

export async function retrieveSavedCartSummary(
  container: MedusaContainer,
  row: SavedCartRow,
  customerId: string
): Promise<SavedCart> {
  const [summary] = await listSavedCartSummaries(container, [row], customerId)
  if (!summary) {
    throw savedCartNotFound(row.id)
  }
  return summary
}

export async function retrieveSavedCartDetail(
  container: MedusaContainer,
  row: SavedCartRow,
  customerId: string
): Promise<SavedCartDetail> {
  const { carts, customers } = await loadCarts(container, [row], detailFields)
  const cart = carts.get(row.cart_id)
  if (!cart || cart.completed_at) {
    throw savedCartNotFound(row.id)
  }
  return {
    ...toSavedCart(row, cart, customers.get(row.customer_id), customerId),
    items: (cart.items ?? []).map(toItem),
  }
}

const adminDetailFields = [...detailFields, "items.product_id"]

// Merchants see every saved cart in the company, including private and checked-out ones. A cart whose
// Medusa cart is gone shows with no items.
export async function listAdminSavedCarts(container: MedusaContainer, rows: SavedCartRow[]): Promise<AdminSavedCart[]> {
  if (!rows.length) {
    return []
  }
  const { carts, customers } = await loadCarts(container, rows, summaryFields)
  return rows.map((row) => toAdminSavedCart(row, carts.get(row.cart_id), customers.get(row.customer_id)))
}

function toAdminSavedCart(row: SavedCartRow, cart: CartRow | undefined, owner: CustomerRow | undefined): AdminSavedCart {
  const items = cart?.items ?? []
  return {
    id: row.id,
    cart_id: row.cart_id,
    name: row.name,
    shared: row.shared,
    owner: {
      customer_id: row.customer_id,
      first_name: owner?.first_name ?? null,
      last_name: owner?.last_name ?? null,
      email: owner?.email ?? null,
    },
    company_id: row.company_id,
    currency_code: cart?.currency_code ?? "",
    line_count: items.length,
    item_count: items.reduce((sum, item) => sum + Number(item.quantity), 0),
    checked_out_at: cart?.completed_at ? iso(cart.completed_at) : null,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

const toAdminItem = (item: CartItemRow): AdminSavedCartItem => {
  const quantity = Number(item.quantity)
  const unitPrice = Number(item.unit_price)
  return {
    id: item.id,
    product_id: item.product_id ?? null,
    variant_id: item.variant_id,
    sku: item.variant_sku,
    title: item.product_title ?? item.title,
    variant_title: item.variant_title,
    thumbnail: item.thumbnail,
    quantity,
    unit_price: unitPrice,
    subtotal: unitPrice * quantity,
  }
}

export async function retrieveAdminSavedCartDetail(
  container: MedusaContainer,
  row: SavedCartRow
): Promise<AdminSavedCartDetail> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ carts, customers }, { data: companies }] = await Promise.all([
    loadCarts(container, [row], adminDetailFields),
    row.company_id
      ? query.graph({ entity: "company", fields: ["id", "name"], filters: { id: row.company_id } })
      : Promise.resolve({ data: [] }),
  ])
  const cart = carts.get(row.cart_id)
  const items = (cart?.items ?? []).map(toAdminItem)
  const companyRows: { id: string; name: string }[] = companies
  const [company] = companyRows
  return {
    ...toAdminSavedCart(row, cart, customers.get(row.customer_id)),
    company: company ? { id: company.id, name: company.name } : null,
    items,
    item_subtotal: items.reduce((sum, item) => sum + item.subtotal, 0),
  }
}
