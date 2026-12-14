import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import type { OrderScheduleFrequency } from "../../../modules/order-schedule/types"
import { assertCanSchedule, assertOwner, retrieveOrderScheduleAccess } from "../../../order-schedules/access"
import { assertChangeable, assertEndDate, assertScheduleDates } from "../../../order-schedules/schedule-rules"
import type { OrderScheduleUpdate } from "../../shared-steps/update-order-schedule"

export type PlanOrderScheduleUpdateInput = {
  id: string
  customer_id: string
  name?: string
  frequency?: OrderScheduleFrequency
  next_run_at?: string
  ends_at?: string | null
}

const iso = (value: Date | string | null) => (value === null ? null : new Date(value).toISOString())

// Owner only, with `shop` for company members. Moving the next run, or changing how often it runs, counts the later
// dates from the next run.
export const planOrderScheduleUpdateStep = createStep(
  "plan-order-schedule-update",
  async (input: PlanOrderScheduleUpdateInput, { container }) => {
    const access = await retrieveOrderScheduleAccess(container, input.id, input.customer_id)
    assertOwner(access)
    assertCanSchedule(access.membership)
    const schedule = access.order_schedule
    assertChangeable(schedule.status)

    const update: OrderScheduleUpdate = { id: schedule.id }
    if (input.name !== undefined) {
      update.name = input.name
    }
    const now = new Date()
    const nextRunAt = input.next_run_at ?? iso(schedule.next_run_at)
    const endsAt = input.ends_at === undefined ? iso(schedule.ends_at) : input.ends_at
    if (input.next_run_at !== undefined) {
      assertScheduleDates({ next_run_at: input.next_run_at, ends_at: endsAt }, now)
    } else if (input.ends_at !== undefined) {
      assertEndDate(input.ends_at, nextRunAt, now)
    }
    if (input.ends_at !== undefined) {
      update.ends_at = input.ends_at
    }
    if (input.frequency !== undefined) {
      update.frequency = input.frequency
    }
    if ((input.next_run_at !== undefined || input.frequency !== undefined) && nextRunAt) {
      update.next_run_at = nextRunAt
      update.starts_at = nextRunAt
    }
    return new StepResponse(update)
  }
)
