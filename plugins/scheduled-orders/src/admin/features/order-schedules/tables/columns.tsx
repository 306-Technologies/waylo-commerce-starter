import { createDataTableColumnHelper } from "@medusajs/ui"
import { PersonCell } from "@waylo-commerce/admin-ui"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { ScheduleStatusBadge } from "../components/schedule-status-badge"
import { FREQUENCY_LABEL } from "../labels"
import type { OrderSchedule } from "../types"

const column = createDataTableColumnHelper<OrderSchedule>()

const dateOrDash = (value: string | null) => (value ? formatDateAndTime(value) : "-")

// Ids match `adminOrderScheduleColumns` in src/api/projections/order-schedule-columns.ts, so saved views can show,
// hide and reorder them.
export const createOrderScheduleColumns = () => [
  column.accessor("name", { header: "Name", enableSorting: true, sortLabel: "Name" }),
  column.accessor("owner", {
    header: "Customer",
    cell: ({ getValue }) => <PersonCell person={getValue()} showEmail />,
  }),
  column.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => <ScheduleStatusBadge status={getValue()} />,
  }),
  column.accessor("frequency", {
    header: "Frequency",
    cell: ({ getValue }) => FREQUENCY_LABEL[getValue()],
  }),
  column.accessor("next_run_at", {
    header: "Next run",
    enableSorting: true,
    sortLabel: "Next run",
    cell: ({ getValue }) => dateOrDash(getValue()),
  }),
  column.accessor("last_run_at", {
    header: "Last run",
    enableSorting: true,
    sortLabel: "Last run",
    cell: ({ getValue }) => dateOrDash(getValue()),
  }),
  column.accessor("company", {
    header: "Company",
    cell: ({ getValue }) => getValue()?.name ?? "-",
  }),
  column.accessor("item_count", { header: "Items" }),
  column.accessor("ends_at", {
    header: "Ends",
    enableSorting: true,
    sortLabel: "Ends",
    cell: ({ getValue }) => dateOrDash(getValue()),
  }),
  column.accessor("created_at", {
    header: "Created",
    enableSorting: true,
    sortLabel: "Created",
    cell: ({ getValue }) => formatDateAndTime(getValue()),
  }),
]
