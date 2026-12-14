import { StatusBadge } from "@medusajs/ui"
import { APPLICATION_STATUS } from "../labels"
import type { BusinessApplicationStatus } from "../types"

export const ApplicationStatusBadge = ({ status }: { status: BusinessApplicationStatus }) => (
  <StatusBadge color={APPLICATION_STATUS[status].color}>{APPLICATION_STATUS[status].label}</StatusBadge>
)
