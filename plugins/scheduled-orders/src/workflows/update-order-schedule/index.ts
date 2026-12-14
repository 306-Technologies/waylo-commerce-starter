import { emitEventStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { updateOrderScheduleStep } from "../shared-steps/update-order-schedule"
import {
  type PlanOrderScheduleUpdateInput,
  planOrderScheduleUpdateStep,
} from "./steps/plan-order-schedule-update"

// Renames a schedule, or changes how often it runs, its next run or its end date. Owner only.
export const updateOrderScheduleWorkflow = createWorkflow(
  "update-order-schedule",
  function (input: PlanOrderScheduleUpdateInput) {
    const update = planOrderScheduleUpdateStep(input)
    const schedule = updateOrderScheduleStep(update)
    emitEventStep({
      eventName: "order-schedule.updated",
      data: transform({ schedule }, ({ schedule }) => ({ id: schedule.id })),
    })
    return new WorkflowResponse(schedule)
  }
)
