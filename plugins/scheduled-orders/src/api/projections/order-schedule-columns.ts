import type { HttpTypes } from "@medusajs/framework/types"

type ColumnInput = Pick<HttpTypes.AdminColumn, "field" | "name"> &
  Partial<Pick<HttpTypes.AdminColumn, "data_type" | "category" | "sortable" | "hideable" | "default_visible">>

// Array order is the default column order.
const defineColumns = (inputs: ColumnInput[]): HttpTypes.AdminColumn[] =>
  inputs.map((input, index) => ({
    id: input.field,
    field: input.field,
    name: input.name,
    data_type: input.data_type ?? "string",
    category: input.category ?? "field",
    sortable: input.sortable ?? false,
    hideable: input.hideable ?? true,
    default_visible: input.default_visible ?? true,
    default_order: (index + 1) * 100,
    context: "display",
  }))

// Columns of the admin scheduled orders table. Fields match the column ids in
// src/admin/features/order-schedules/tables/columns.tsx. Sortable ones must be in `adminOrderScheduleFields`, which
// the list route allows in `?order=`.
export const adminOrderScheduleColumns = defineColumns([
  { field: "name", name: "Name", sortable: true, hideable: false },
  { field: "owner", name: "Customer", category: "relationship" },
  { field: "status", name: "Status", data_type: "enum", category: "status" },
  { field: "frequency", name: "Frequency", data_type: "enum" },
  { field: "next_run_at", name: "Next run", data_type: "date", category: "timestamp", sortable: true },
  { field: "last_run_at", name: "Last run", data_type: "date", category: "timestamp", sortable: true },
  { field: "company", name: "Company", category: "relationship", default_visible: false },
  { field: "item_count", name: "Items", data_type: "number", category: "metric", default_visible: false },
  {
    field: "ends_at",
    name: "Ends",
    data_type: "date",
    category: "timestamp",
    sortable: true,
    default_visible: false,
  },
  {
    field: "created_at",
    name: "Created",
    data_type: "date",
    category: "timestamp",
    sortable: true,
    default_visible: false,
  },
])
