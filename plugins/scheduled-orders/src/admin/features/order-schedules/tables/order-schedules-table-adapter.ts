import {
  createTableAdapter,
  toStringList,
  type ConfigurableTableData,
  type ConfigurableTableQuery,
} from "@waylo-commerce/admin-ui"
import { isScheduleStatus } from "../labels"
import { useOrderSchedules } from "../queries"
import type { ListOrderSchedulesQuery, OrderSchedule } from "../types"
import { createOrderScheduleColumns } from "./columns"
import { orderScheduleFilters } from "./filters"

/** Matches `src/api/admin/views/order-schedules/columns`. */
const ORDER_SCHEDULE_VIEW_ENTITY = "order-schedules"

// The list route takes `status` as repeated keys, so this maps the query itself instead of using `toListParams`.
const toListQuery = (query: ConfigurableTableQuery): ListOrderSchedulesQuery => {
  const status = toStringList(query.status)?.filter(isScheduleStatus)
  return {
    limit: query.limit,
    offset: query.offset,
    order: query.order ?? "next_run_at",
    ...(status?.length ? { status } : {}),
  }
}

const useOrderScheduleTableData = (
  _fields: string,
  query: ConfigurableTableQuery,
): ConfigurableTableData<OrderSchedule> => {
  const { data, isLoading, isError, error, refetch } = useOrderSchedules(toListQuery(query))
  return { data: data?.order_schedules, count: data?.count, isLoading, isError, error, refetch }
}

export const orderSchedulesTableAdapter = createTableAdapter<OrderSchedule>({
  entity: ORDER_SCHEDULE_VIEW_ENTITY,
  entityName: "Scheduled orders",
  filters: orderScheduleFilters,
  getColumns: () => createOrderScheduleColumns(),
  useData: useOrderScheduleTableData,
  getRowHref: (schedule) => `/scheduled-orders/${schedule.id}`,
  // The list route doesn't accept `q`.
  enableSearch: false,
  maxPageSize: 100,
  emptyState: {
    empty: {
      heading: "No scheduled orders",
      description: "Buyers schedule orders from their cart on the storefront.",
    },
  },
})
