import { StatusBadge } from "@medusajs/ui"
import { RUN_STATUS, SCHEDULE_STATUS } from "../labels"
import type { OrderScheduleRunStatus, OrderScheduleStatus } from "../types"

export const ScheduleStatusBadge = ({ status }: { status: OrderScheduleStatus }) => (
  <StatusBadge color={SCHEDULE_STATUS[status].color}>{SCHEDULE_STATUS[status].label}</StatusBadge>
)

export const RunStatusBadge = ({ status }: { status: OrderScheduleRunStatus }) => (
  <StatusBadge color={RUN_STATUS[status].color}>{RUN_STATUS[status].label}</StatusBadge>
)
