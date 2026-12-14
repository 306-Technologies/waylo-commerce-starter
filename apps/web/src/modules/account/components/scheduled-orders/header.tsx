import { useMatch } from "@tanstack/react-router"
import { StatusBadge } from "@waylo-commerce/ui/components/badge"
import { formatDateAndTime } from "@waylo-commerce/utils"
import type { FC } from "react"

import { ownerName } from "./index"
import { SCHEDULE_STATUS } from "./labels"
import { ScheduleActions } from "./schedule-actions"

// The account layout renders these before the page's loader data may be ready, so read it without throwing.
const useScheduleDetail = () =>
  useMatch({ from: "/$countryCode/_main/account/_dashboard/scheduled-orders/$id", shouldThrow: false })?.loaderData

export const ScheduleTitle: FC = () => <>{useScheduleDetail()?.schedule.name ?? "Scheduled order"}</>

export const ScheduleBadge: FC = () => {
  const detail = useScheduleDetail()
  if (!detail) return null
  const status = SCHEDULE_STATUS[detail.schedule.status]
  return <StatusBadge color={status.color}>{status.label}</StatusBadge>
}

export const ScheduleSubtitle: FC = () => {
  const detail = useScheduleDetail()
  if (!detail) return null
  const { schedule } = detail
  return (
    <>
      {schedule.is_owner ? "Scheduled by you" : `Scheduled by ${ownerName(schedule)}`} · created{" "}
      {formatDateAndTime(schedule.created_at)}
    </>
  )
}

export const ScheduleActionsHeader: FC = () => {
  const detail = useScheduleDetail()
  return detail ? <ScheduleActions schedule={detail.schedule} /> : null
}
