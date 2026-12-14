import type { HttpTypes } from "@medusajs/framework/types"

type ColumnInput = Pick<HttpTypes.AdminColumn, "field" | "name"> &
  Partial<Pick<HttpTypes.AdminColumn, "data_type" | "category" | "hideable" | "default_visible">>

const defineColumns = (inputs: ColumnInput[]): HttpTypes.AdminColumn[] =>
  inputs.map((input, index) => ({
    id: input.field,
    field: input.field,
    name: input.name,
    data_type: input.data_type ?? "string",
    category: input.category ?? "field",
    sortable: false,
    hideable: input.hideable ?? true,
    default_visible: input.default_visible ?? true,
    default_order: (index + 1) * 100,
    context: "display",
  }))

// Fields match the column ids of the admin's business applications table.
export const adminBusinessApplicationColumns = defineColumns([
  { field: "company_name", name: "Company", hideable: false },
  { field: "email", name: "Email" },
  { field: "country_code", name: "Location" },
  { field: "status", name: "Status", data_type: "enum", category: "status" },
  { field: "submitted_at", name: "Submitted", data_type: "date", category: "timestamp" },
  { field: "reviewed_at", name: "Reviewed", data_type: "date", category: "timestamp", default_visible: false },
])
