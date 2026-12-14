import type { MedusaContainer } from "@medusajs/framework/types"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import {
  assertCanSchedule,
  assertOwner,
  orderScheduleNotFound,
  orderScheduleService,
  retrieveOrderScheduleAccess,
  type OrderScheduleRow,
} from "../../../order-schedules/access"
import { type OrderScheduleStatusAction, planStatusChange } from "../../../order-schedules/schedule-rules"
import type { OrderScheduleUpdate } from "../../shared-steps/update-order-schedule"

// `customer_id` is null when a merchant acts from the admin; the admin route's access area covers them.
export type PlanOrderScheduleStatusInput = {
  id: string
  customer_id: string | null
  action: OrderScheduleStatusAction
}

async function retrieveSchedule(
  container: MedusaContainer,
  input: PlanOrderScheduleStatusInput
): Promise<OrderScheduleRow> {
  if (input.customer_id === null) {
    const [schedule] = await orderScheduleService(container).listOrderSchedules({ id: input.id })
    if (!schedule) {
      throw orderScheduleNotFound(input.id)
    }
    return schedule
  }
  const access = await retrieveOrderScheduleAccess(container, input.id, input.customer_id)
  assertOwner(access)
  // Stopping orders never needs a permission; starting them again needs `shop`, as creating does.
  if (input.action === "resume") {
    assertCanSchedule(access.membership)
  }
  return access.order_schedule
}

export const planOrderScheduleStatusStep = createStep(
  "plan-order-schedule-status",
  async (input: PlanOrderScheduleStatusInput, { container }) => {
    const schedule = await retrieveSchedule(container, input)
    const change = planStatusChange(schedule, input.action, new Date())
    return new StepResponse<OrderScheduleUpdate>({ id: schedule.id, ...change })
  }
)
