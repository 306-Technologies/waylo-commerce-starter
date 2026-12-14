import { createDataTableColumnHelper, Text } from "@medusajs/ui"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { ApplicationStatusBadge } from "../components/application-status-badge"
import { applicationLocation, applicationName } from "../labels"
import type { BusinessApplication } from "../types"

const column = createDataTableColumnHelper<BusinessApplication>()

// Ids match `adminBusinessApplicationColumns` in src/api/projections/business-application-columns.ts,
// so saved views can show, hide and reorder them.
export const createBusinessApplicationColumns = () => [
  column.accessor("fields", {
    id: "company_name",
    header: "Company",
    cell: ({ row }) => (
      <Text size="small" weight="plus">
        {applicationName(row.original)}
      </Text>
    ),
  }),
  column.accessor("email", { header: "Email" }),
  column.accessor("country_code", {
    header: "Location",
    cell: ({ row }) => applicationLocation(row.original),
  }),
  column.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => <ApplicationStatusBadge status={getValue()} />,
  }),
  column.accessor("submitted_at", {
    header: "Submitted",
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? formatDateAndTime(value) : "-"
    },
  }),
  column.accessor("reviewed_at", {
    header: "Reviewed",
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? formatDateAndTime(value) : "-"
    },
  }),
]
