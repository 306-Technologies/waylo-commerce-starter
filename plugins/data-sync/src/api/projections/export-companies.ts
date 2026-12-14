import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"
import { iso } from "../../data-sync/export-page"

export type ExportCompany = AdminApiComponents["schemas"]["DataSyncExportCompany"]

type CompanyRow = Omit<ExportCompany, "deleted" | "created_at" | "updated_at" | "employees"> & {
  created_at: Date | string
  updated_at: Date | string
  employees: ExportCompany["employees"] | null
}

// Read by entity name only: companies belong to the company plugin, which data-sync doesn't import.
export const exportCompanyFields = [
  "id",
  "created_at",
  "updated_at",
  "name",
  "email",
  "phone",
  "tax_id",
  "currency_code",
  "status",
  "customer_group_id",
  "metadata",
  "employees.id",
  "employees.customer_id",
  "employees.role",
  "employees.status",
]

export async function readExportCompanies(container: MedusaContainer, ids: string[]): Promise<ExportCompany[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "company", fields: exportCompanyFields, filters: { id: ids } })
  const rows: CompanyRow[] = data
  return rows.map((row) => ({
    id: row.id,
    deleted: false,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    name: row.name,
    email: row.email,
    phone: row.phone,
    tax_id: row.tax_id,
    currency_code: row.currency_code,
    status: row.status,
    customer_group_id: row.customer_group_id,
    metadata: row.metadata,
    employees: (row.employees ?? []).map(({ id, customer_id, role, status }) => ({ id, customer_id, role, status })),
  }))
}
