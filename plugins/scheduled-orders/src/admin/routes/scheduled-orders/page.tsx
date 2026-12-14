import { defineRouteConfig } from "@medusajs/admin-sdk"
import { LayoutComposer } from "@medusajs/dashboard/components"
import { OrderSchedulesTable } from "../../features/order-schedules/components/order-schedules-table"

// Widgets can be added to this page in the `order_schedule.list` zone.
const ScheduledOrdersPage = () => (
  <LayoutComposer
    widgetsZonePrefix="order_schedule.list"
    preferredLayoutId="core:single-column"
    sections={{
      main: (
        <LayoutComposer.Entry id="OrderSchedulesTable">
          <OrderSchedulesTable />
        </LayoutComposer.Entry>
      ),
    }}
  />
)

export const config = defineRouteConfig({
  label: "Scheduled orders",
  nested: "/orders",
})

export const handle = {
  breadcrumb: () => "Scheduled orders",
}

export default ScheduledOrdersPage
