import { emitEventStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { updateOrderScheduleStep } from "../shared-steps/update-order-schedule"
import {
  type PlanOrderScheduleStatusInput,
  planOrderScheduleStatusStep,
} from "./steps/plan-order-schedule-status"

// Pauses, resumes or cancels a schedule, for its owner or a merchant. Orders already placed and carts waiting for
// checkout are left alone.
export const changeOrderScheduleStatusWorkflow = createWorkflow(
  "change-order-schedule-status",
  function (input: PlanOrderScheduleStatusInput) {
    const change = planOrderScheduleStatusStep(input)
    const schedule = updateOrderScheduleStep(change)
    const data = transform({ schedule }, ({ schedule }) => ({ id: schedule.id }))
    when("order-schedule-canceled", { input }, ({ input }) => input.action === "cancel").then(() => {
      emitEventStep({ eventName: "order-schedule.canceled", data }).config({ name: "emit-order-schedule-canceled" })
    })
    when("order-schedule-paused-or-resumed", { input }, ({ input }) => input.action !== "cancel").then(() => {
      emitEventStep({ eventName: "order-schedule.updated", data }).config({ name: "emit-order-schedule-updated" })
    })
    return new WorkflowResponse(schedule)
  }
)
