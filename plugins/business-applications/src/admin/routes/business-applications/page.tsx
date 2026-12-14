import { defineRouteConfig } from "@medusajs/admin-sdk"
import { LayoutComposer } from "@medusajs/dashboard/components"
import { DocumentText } from "@medusajs/icons"
import { BusinessApplicationsTable } from "../../features/business-applications/components/business-applications-table"

const BusinessApplicationsPage = () => (
  <LayoutComposer
    widgetsZonePrefix="business_application.list"
    preferredLayoutId="core:single-column"
    sections={{
      main: (
        <LayoutComposer.Entry id="BusinessApplicationsTable">
          <BusinessApplicationsTable />
        </LayoutComposer.Entry>
      ),
    }}
  />
)

export const config = defineRouteConfig({
  label: "Applications",
  icon: DocumentText,
})

export const handle = {
  breadcrumb: () => "Applications",
}

export default BusinessApplicationsPage
