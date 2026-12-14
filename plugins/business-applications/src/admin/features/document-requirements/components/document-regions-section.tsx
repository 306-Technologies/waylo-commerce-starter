import { Plus } from "@medusajs/icons"
import { ConfigurableDataTable } from "@waylo-commerce/admin-ui"
import { documentRegionsTableAdapter } from "../tables/document-regions-table-adapter"

export const DocumentRegionsSection = () => (
  <ConfigurableDataTable
    adapter={documentRegionsTableAdapter}
    subHeading="Set the documents a business uploads to apply for an account."
    actions={[{ label: "Create", icon: <Plus />, to: "create" }]}
  />
)
