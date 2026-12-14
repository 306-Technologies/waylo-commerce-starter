import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminCustomer, DetailWidgetProps } from "@medusajs/framework/types"
import { ProductListsSection } from "../features/customer-product-lists/components/product-lists-section"

const CustomerProductListsWidget = ({ data }: DetailWidgetProps<AdminCustomer>) => (
  <ProductListsSection customerId={data.id} />
)

export const config = defineWidgetConfig({
  zone: "customer.details",
})

export default CustomerProductListsWidget
