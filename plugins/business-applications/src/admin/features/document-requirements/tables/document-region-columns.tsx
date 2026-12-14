import { createDataTableColumnHelper, Text } from "@medusajs/ui"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { type DocumentRegion, regionName } from "../types"

const column = createDataTableColumnHelper<DocumentRegion>()

// Ids match `adminDocumentRegionColumns` in src/api/projections/document-region-columns.ts,
// so saved views can show, hide and reorder them.
export const createDocumentRegionColumns = () => [
  column.accessor("country_code", {
    header: "Country",
    cell: ({ row }) => (
      <Text size="small" weight="plus">
        {regionName(row.original)}
      </Text>
    ),
  }),
  column.accessor("requirements", {
    header: "Documents",
    cell: ({ getValue }) => <span className="tabular-nums">{getValue().length}</span>,
  }),
  column.accessor("updated_at", {
    header: "Updated",
    cell: ({ getValue }) => formatDateAndTime(getValue()),
  }),
]
