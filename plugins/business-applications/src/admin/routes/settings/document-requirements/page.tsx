import { defineRouteConfig } from "@medusajs/admin-sdk"
import { LayoutComposer } from "@medusajs/dashboard/components"
import { DocumentText } from "@medusajs/icons"
import { Outlet } from "react-router-dom"
import { DocumentRegionsSection } from "../../../features/document-requirements/components/document-regions-section"

const DocumentRequirementsPage = () => (
  <>
    <LayoutComposer
      widgetsZonePrefix="document_region.list"
      preferredLayoutId="core:single-column"
      sections={{
        main: (
          <LayoutComposer.Entry id="DocumentRegionsTable">
            <DocumentRegionsSection />
          </LayoutComposer.Entry>
        ),
      }}
    />
    <Outlet />
  </>
)

export const config = defineRouteConfig({
  label: "Document requirements",
  icon: DocumentText,
})

export const handle = {
  breadcrumb: () => "Document requirements",
}

export default DocumentRequirementsPage
