import { MedusaError } from "@medusajs/framework/utils"
import type { OrderScheduleFrequency, OrderScheduleStatus } from "../modules/order-schedule/types"
import { nextRunAt } from "./next-run"

export type OrderScheduleStatusAction = "pause" | "resume" | "cancel"

export type ScheduleState = {
  status: OrderScheduleStatus
  frequency: OrderScheduleFrequency
  starts_at: Date | string
  next_run_at: Date | string | null
  ends_at: Date | string | null
}

export type StatusChange = { status: OrderScheduleStatus; next_run_at: string | null }

const notAllowed = (message: string) => new MedusaError(MedusaError.Types.NOT_ALLOWED, message)

const iso = (value: Date | string | null) => (value === null ? null : new Date(value).toISOString())

// The end date can't come before the next run, or the schedule would never run again.
export function assertEndDate(endsAt: string | null, nextRunAt: Date | string | null, now: Date): void {
  if (!endsAt) {
    return
  }
  const next = nextRunAt ? new Date(nextRunAt) : null
  const earliest = next && next > now ? next : now
  if (new Date(endsAt) < earliest) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "The end date can't be before the next run")
  }
}

export function assertScheduleDates(dates: { next_run_at: string; ends_at: string | null }, now: Date): void {
  if (new Date(dates.next_run_at) <= now) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "The next run must be in the future")
  }
  assertEndDate(dates.ends_at, dates.next_run_at, now)
}

export function assertChangeable(status: OrderScheduleStatus): void {
  if (status !== "active" && status !== "paused") {
    throw notAllowed(`A ${status} schedule can't be changed`)
  }
}

// Pausing keeps the dates; resuming picks up at the next date still ahead, or completes when none is left before the
// end date. Canceling clears the next run.
export function planStatusChange(schedule: ScheduleState, action: OrderScheduleStatusAction, now: Date): StatusChange {
  if (action === "pause") {
    if (schedule.status !== "active") {
      throw notAllowed("Only an active schedule can be paused")
    }
    return { status: "paused", next_run_at: iso(schedule.next_run_at) }
  }
  if (action === "resume") {
    if (schedule.status !== "paused") {
      throw notAllowed("Only a paused schedule can be resumed")
    }
    const current = schedule.next_run_at ? new Date(schedule.next_run_at) : null
    const next = current && current > now ? current : nextRunAt(schedule, now)
    return next ? { status: "active", next_run_at: next.toISOString() } : { status: "completed", next_run_at: null }
  }
  assertChangeable(schedule.status)
  return { status: "canceled", next_run_at: null }
}
