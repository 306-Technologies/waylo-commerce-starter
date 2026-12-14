import type { OrderScheduleFrequency } from "../modules/order-schedule/types"

export type ScheduleDates = {
  frequency: OrderScheduleFrequency
  starts_at: Date | string
  ends_at: Date | string | null
}

const DAY_MS = 24 * 60 * 60 * 1000

const DAYS: Partial<Record<OrderScheduleFrequency, number>> = { weekly: 7, every_2_weeks: 14 }
const MONTHS: Partial<Record<OrderScheduleFrequency, number>> = { monthly: 1, quarterly: 3 }

// Keeps the start's day of the month, or the month's last day when the month is shorter, and its time of day. In UTC.
export function addMonths(start: Date, months: number): Date {
  const target = new Date(start.getTime())
  target.setUTCDate(1)
  target.setUTCMonth(start.getUTCMonth() + months)
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  target.setUTCDate(Math.min(start.getUTCDate(), lastDay))
  return target
}

function occurrence(start: Date, frequency: OrderScheduleFrequency, n: number): Date {
  const days = DAYS[frequency]
  if (days) {
    return new Date(start.getTime() + n * days * DAY_MS)
  }
  const months = MONTHS[frequency]
  return months ? addMonths(start, n * months) : start
}

function firstIndexAfter(start: Date, frequency: OrderScheduleFrequency, after: Date): number {
  const elapsed = after.getTime() - start.getTime()
  if (elapsed < 0) {
    return 0
  }
  const days = DAYS[frequency]
  if (days) {
    return Math.floor(elapsed / (days * DAY_MS))
  }
  const months = MONTHS[frequency] ?? 1
  const monthsApart =
    (after.getUTCFullYear() - start.getUTCFullYear()) * 12 + after.getUTCMonth() - start.getUTCMonth()
  return Math.max(0, Math.floor(monthsApart / months) - 1)
}

// The schedule's first date strictly after `after`, counted from `starts_at` so dates never drift. Null when there
// is none left: a `once` schedule whose date passed, or a date after `ends_at`.
export function nextRunAt(schedule: ScheduleDates, after: Date): Date | null {
  const start = new Date(schedule.starts_at)
  const end = schedule.ends_at ? new Date(schedule.ends_at) : null
  let next: Date | null = null
  if (schedule.frequency === "once") {
    next = start > after ? start : null
  } else {
    let n = firstIndexAfter(start, schedule.frequency, after)
    next = occurrence(start, schedule.frequency, n)
    while (next <= after) {
      n += 1
      next = occurrence(start, schedule.frequency, n)
    }
  }
  return next && (!end || next <= end) ? next : null
}
