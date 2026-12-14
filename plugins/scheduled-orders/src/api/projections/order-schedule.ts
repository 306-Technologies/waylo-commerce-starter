import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminApiComponents, StoreApiComponents } from "@waylo-commerce/types"
import type {
  OrderScheduleAddress,
  OrderScheduleFrequency,
  OrderScheduleItem as StoredItem,
  OrderScheduleRunStatus,
  OrderScheduleStatus,
} from "../../modules/order-schedule/types"

export type OrderSchedule = StoreApiComponents["schemas"]["OrderSchedule"]
export type OrderScheduleDetail = StoreApiComponents["schemas"]["OrderScheduleDetail"]
export type OrderScheduleRun = StoreApiComponents["schemas"]["OrderScheduleRun"]
export type AdminOrderSchedule = AdminApiComponents["schemas"]["AdminOrderSchedule"]
export type AdminOrderScheduleDetail = AdminApiComponents["schemas"]["AdminOrderScheduleDetail"]
type OrderScheduleItem = StoreApiComponents["schemas"]["OrderScheduleItem"]
type ShippingOption = StoreApiComponents["schemas"]["OrderScheduleShippingOption"]

type DateValue = Date | string

export type OrderScheduleRecord = {
  id: string
  customer_id: string
  company_id: string | null
  name: string
  status: OrderScheduleStatus
  frequency: OrderScheduleFrequency
  region_id: string
  currency_code: string
  items: StoredItem[]
  shipping_address: OrderScheduleAddress | null
  billing_address: OrderScheduleAddress | null
  shipping_option_id: string | null
  next_run_at: DateValue | null
  ends_at: DateValue | null
  last_run_at: DateValue | null
  created_at: DateValue
  updated_at: DateValue
}

export type OrderScheduleRunRecord = {
  id: string
  scheduled_for: DateValue
  status: OrderScheduleRunStatus
  cart_id: string | null
  order_id: string | null
  reason_code: string | null
  created_at: DateValue
  updated_at: DateValue
}

// Query graph fields of the admin list; the list route allows `?order=` on these.
export const adminOrderScheduleFields = [
  "id",
  "customer_id",
  "company_id",
  "name",
  "status",
  "frequency",
  "region_id",
  "currency_code",
  "items",
  "shipping_address",
  "billing_address",
  "shipping_option_id",
  "next_run_at",
  "ends_at",
  "last_run_at",
  "created_at",
  "updated_at",
]

type CustomerRow = { id: string; first_name: string | null; last_name: string | null; email: string | null }
type CompanyRow = { id: string; name: string }
type VariantRow = {
  id: string
  sku: string | null
  title: string | null
  product: { id: string; handle: string | null; title: string | null; thumbnail: string | null } | null
}
type ShippingOptionRow = { id: string; name: string | null }

const iso = (value: DateValue) => new Date(value).toISOString()
const isoOrNull = (value: DateValue | null) => (value === null ? null : iso(value))

const counts = (row: OrderScheduleRecord) => ({
  line_count: row.items.length,
  item_count: row.items.reduce((sum, item) => sum + item.quantity, 0),
})

const dates = (row: OrderScheduleRecord) => ({
  next_run_at: isoOrNull(row.next_run_at),
  ends_at: isoOrNull(row.ends_at),
  last_run_at: isoOrNull(row.last_run_at),
  created_at: iso(row.created_at),
  updated_at: iso(row.updated_at),
})

async function loadCustomers(container: MedusaContainer, rows: OrderScheduleRecord[]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "customer",
    fields: ["id", "first_name", "last_name", "email"],
    filters: { id: [...new Set(rows.map((row) => row.customer_id))] },
  })
  const customers: CustomerRow[] = data
  return new Map(customers.map((customer) => [customer.id, customer]))
}

function toOrderSchedule(row: OrderScheduleRecord, owner: CustomerRow | undefined, customerId: string): OrderSchedule {
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    frequency: row.frequency,
    is_owner: row.customer_id === customerId,
    owner: {
      customer_id: row.customer_id,
      first_name: owner?.first_name ?? null,
      last_name: owner?.last_name ?? null,
    },
    company_id: row.company_id,
    region_id: row.region_id,
    currency_code: row.currency_code,
    ...counts(row),
    ...dates(row),
  }
}

export async function listOrderScheduleSummaries(
  container: MedusaContainer,
  rows: OrderScheduleRecord[],
  customerId: string
): Promise<OrderSchedule[]> {
  if (!rows.length) {
    return []
  }
  const customers = await loadCustomers(container, rows)
  return rows.map((row) => toOrderSchedule(row, customers.get(row.customer_id), customerId))
}

export async function retrieveOrderScheduleSummary(
  container: MedusaContainer,
  row: OrderScheduleRecord,
  customerId: string
): Promise<OrderSchedule> {
  const customers = await loadCustomers(container, [row])
  return toOrderSchedule(row, customers.get(row.customer_id), customerId)
}

// Product details come from the variants as they are now; a deleted variant keeps its id and quantity only.
async function loadDetail(
  container: MedusaContainer,
  row: OrderScheduleRecord
): Promise<{ items: OrderScheduleItem[]; shipping_option: ShippingOption | null }> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data: variantData }, { data: optionData }] = await Promise.all([
    query.graph({
      entity: "variant",
      fields: ["id", "sku", "title", "product.id", "product.handle", "product.title", "product.thumbnail"],
      filters: { id: row.items.map((item) => item.variant_id) },
    }),
    row.shipping_option_id
      ? query.graph({ entity: "shipping_option", fields: ["id", "name"], filters: { id: row.shipping_option_id } })
      : Promise.resolve({ data: [] }),
  ])
  const variantRows: VariantRow[] = variantData
  const optionRows: ShippingOptionRow[] = optionData
  const variants = new Map(variantRows.map((variant) => [variant.id, variant]))
  const [option] = optionRows
  return {
    items: row.items.map((item) => {
      const variant = variants.get(item.variant_id)
      return {
        variant_id: item.variant_id,
        quantity: item.quantity,
        product_id: variant?.product?.id ?? null,
        product_handle: variant?.product?.handle ?? null,
        sku: variant?.sku ?? null,
        title: variant?.product?.title ?? null,
        variant_title: variant?.title ?? null,
        thumbnail: variant?.product?.thumbnail ?? null,
      }
    }),
    shipping_option: row.shipping_option_id ? { id: row.shipping_option_id, name: option?.name ?? null } : null,
  }
}

export async function retrieveOrderScheduleDetail(
  container: MedusaContainer,
  row: OrderScheduleRecord,
  customerId: string
): Promise<OrderScheduleDetail> {
  const [summary, detail] = await Promise.all([
    retrieveOrderScheduleSummary(container, row, customerId),
    loadDetail(container, row),
  ])
  return {
    ...summary,
    ...detail,
    shipping_address: row.shipping_address,
    billing_address: row.billing_address,
  }
}

// The cart a run built is the buyer's cart: anyone holding its id can read it, so only its owner sees it.
export function toOrderScheduleRun(run: OrderScheduleRunRecord, showCart: boolean): OrderScheduleRun {
  return {
    id: run.id,
    scheduled_for: iso(run.scheduled_for),
    status: run.status,
    cart_id: showCart ? run.cart_id : null,
    order_id: run.order_id,
    reason_code: run.reason_code,
    created_at: iso(run.created_at),
    updated_at: iso(run.updated_at),
  }
}

async function loadCompanies(container: MedusaContainer, rows: OrderScheduleRecord[]) {
  const ids = [...new Set(rows.flatMap((row) => (row.company_id ? [row.company_id] : [])))]
  if (!ids.length) {
    return new Map<string, CompanyRow>()
  }
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "company", fields: ["id", "name"], filters: { id: ids } })
  const companies: CompanyRow[] = data
  return new Map(companies.map((company) => [company.id, company]))
}

function toAdminOrderSchedule(
  row: OrderScheduleRecord,
  owner: CustomerRow | undefined,
  company: CompanyRow | undefined
): AdminOrderSchedule {
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    frequency: row.frequency,
    owner: {
      customer_id: row.customer_id,
      first_name: owner?.first_name ?? null,
      last_name: owner?.last_name ?? null,
      email: owner?.email ?? null,
    },
    company: company ? { id: company.id, name: company.name } : null,
    region_id: row.region_id,
    currency_code: row.currency_code,
    ...counts(row),
    ...dates(row),
  }
}

export async function listAdminOrderSchedules(
  container: MedusaContainer,
  rows: OrderScheduleRecord[]
): Promise<AdminOrderSchedule[]> {
  if (!rows.length) {
    return []
  }
  const [customers, companies] = await Promise.all([loadCustomers(container, rows), loadCompanies(container, rows)])
  return rows.map((row) =>
    toAdminOrderSchedule(row, customers.get(row.customer_id), row.company_id ? companies.get(row.company_id) : undefined)
  )
}

export async function retrieveAdminOrderSchedule(
  container: MedusaContainer,
  row: OrderScheduleRecord
): Promise<AdminOrderSchedule> {
  const [customers, companies] = await Promise.all([loadCustomers(container, [row]), loadCompanies(container, [row])])
  return toAdminOrderSchedule(row, customers.get(row.customer_id), row.company_id ? companies.get(row.company_id) : undefined)
}

export async function retrieveAdminOrderScheduleDetail(
  container: MedusaContainer,
  row: OrderScheduleRecord
): Promise<AdminOrderScheduleDetail> {
  const [customers, companies, detail] = await Promise.all([
    loadCustomers(container, [row]),
    loadCompanies(container, [row]),
    loadDetail(container, row),
  ])
  return {
    ...toAdminOrderSchedule(
      row,
      customers.get(row.customer_id),
      row.company_id ? companies.get(row.company_id) : undefined
    ),
    ...detail,
    shipping_address: row.shipping_address,
    billing_address: row.billing_address,
  }
}
