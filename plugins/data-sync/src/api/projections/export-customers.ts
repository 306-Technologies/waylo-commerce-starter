import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"
import { iso } from "../../data-sync/export-page"

export type ExportCustomer = AdminApiComponents["schemas"]["DataSyncExportCustomer"]
type ExportAddress = ExportCustomer["addresses"][number]

type CustomerRow = {
  id: string
  created_at: Date | string
  updated_at: Date | string
  email: string | null
  first_name: string | null
  last_name: string | null
  company_name: string | null
  phone: string | null
  has_account: boolean
  metadata: ExportCustomer["metadata"]
  groups: { id: string }[] | null
  addresses: ExportAddress[] | null
}

const ADDRESS_FIELDS = [
  "id",
  "address_name",
  "is_default_shipping",
  "is_default_billing",
  "company",
  "first_name",
  "last_name",
  "address_1",
  "address_2",
  "city",
  "province",
  "postal_code",
  "country_code",
  "phone",
]

export const exportCustomerFields = [
  "id",
  "created_at",
  "updated_at",
  "email",
  "first_name",
  "last_name",
  "company_name",
  "phone",
  "has_account",
  "metadata",
  "groups.id",
  ...ADDRESS_FIELDS.map((field) => `addresses.${field}`),
]

const toAddress = (row: ExportAddress): ExportAddress => ({
  id: row.id,
  address_name: row.address_name,
  is_default_shipping: row.is_default_shipping,
  is_default_billing: row.is_default_billing,
  company: row.company,
  first_name: row.first_name,
  last_name: row.last_name,
  address_1: row.address_1,
  address_2: row.address_2,
  city: row.city,
  province: row.province,
  postal_code: row.postal_code,
  country_code: row.country_code,
  phone: row.phone,
})

export async function readExportCustomers(container: MedusaContainer, ids: string[]): Promise<ExportCustomer[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "customer", fields: exportCustomerFields, filters: { id: ids } })
  const rows: CustomerRow[] = data
  return rows.map((row) => ({
    id: row.id,
    deleted: false,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    email: row.email,
    first_name: row.first_name,
    last_name: row.last_name,
    company_name: row.company_name,
    phone: row.phone,
    has_account: row.has_account,
    metadata: row.metadata,
    group_ids: (row.groups ?? []).map(({ id }) => id),
    addresses: (row.addresses ?? []).map(toAddress),
  }))
}
