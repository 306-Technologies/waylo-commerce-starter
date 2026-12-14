import { createSelectFilter } from "@waylo-commerce/admin-ui"
import { SCHEDULE_STATUS, SCHEDULE_STATUSES } from "../labels"

// Only filters `GET /admin/order-schedules` accepts.
export const orderScheduleFilters = [
  createSelectFilter(
    "status",
    "Status",
    SCHEDULE_STATUSES.map((status) => ({ label: SCHEDULE_STATUS[status].label, value: status })),
  ),
]
