import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { DetailWidgetProps } from "@medusajs/framework/types"
import { SavedCartsSection } from "../features/company-saved-carts/components/saved-carts-section"

// The company page lists core sections first, so with no outstanding invoices this sits under Employees.
// Merchants can move it from "Customize page".
const CompanySavedCartsWidget = ({ data }: DetailWidgetProps<{ id: string }>) => (
  <SavedCartsSection companyId={data.id} />
)

export const config = defineWidgetConfig({
  zone: "company.details",
})

export default CompanySavedCartsWidget
