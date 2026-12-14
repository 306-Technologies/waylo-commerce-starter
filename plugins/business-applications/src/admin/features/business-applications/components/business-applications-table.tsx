import { ConfigurableDataTable } from "@waylo-commerce/admin-ui"
import { businessApplicationsTableAdapter } from "../tables/business-applications-table-adapter"

export const BusinessApplicationsTable = () => (
  <ConfigurableDataTable
    adapter={businessApplicationsTableAdapter}
    subHeading="Review businesses applying for an account."
  />
)
