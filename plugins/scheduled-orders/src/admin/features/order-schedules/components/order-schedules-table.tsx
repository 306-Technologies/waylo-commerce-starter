import { ConfigurableDataTable } from "@waylo-commerce/admin-ui"
import { orderSchedulesTableAdapter } from "../tables/order-schedules-table-adapter"

export const OrderSchedulesTable = () => (
  <ConfigurableDataTable
    adapter={orderSchedulesTableAdapter}
    subHeading="Orders buyers scheduled from their cart, once or on repeat."
  />
)
