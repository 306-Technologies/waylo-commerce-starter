import { createSelectFilter } from "@waylo-commerce/admin-ui"
import { APPLICATION_STATUS, APPLICATION_STATUSES } from "../labels"

// Only filters `GET /admin/business-applications` accepts.
export const businessApplicationFilters = [
  createSelectFilter(
    "status",
    "Status",
    APPLICATION_STATUSES.map((status) => ({ label: APPLICATION_STATUS[status].label, value: status }))
  ),
]
