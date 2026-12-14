import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { orderScheduleService, type OrderScheduleRow } from "../../../order-schedules/access"
import type { NewOrderSchedule } from "./snapshot-order-schedule-cart"

export const createOrderScheduleStep = createStep(
  "create-order-schedule",
  async (input: NewOrderSchedule, { container }) => {
    const created = await orderScheduleService(container).createOrderSchedules({
      ...input,
      starts_at: new Date(input.starts_at),
      next_run_at: new Date(input.next_run_at),
      ends_at: input.ends_at ? new Date(input.ends_at) : null,
      status: "active",
    })
    return new StepResponse<OrderScheduleRow, string>(created, created.id)
  },
  async (id, { container }) => {
    if (id) {
      await orderScheduleService(container).deleteOrderSchedules(id)
    }
  }
)
