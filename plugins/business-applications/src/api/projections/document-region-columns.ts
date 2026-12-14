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

// Fields match the column ids in src/admin/features/document-requirements/tables/document-region-columns.tsx.
export const adminDocumentRegionColumns = defineColumns([
  { field: "country_code", name: "Country", hideable: false },
  { field: "requirements", name: "Documents", data_type: "number" },
  { field: "updated_at", name: "Updated", data_type: "date", category: "timestamp", default_visible: false },
])
