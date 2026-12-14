import { emitEventStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { createOrderScheduleStep } from "./steps/create-order-schedule"
import {
  type SnapshotOrderScheduleCartInput,
  snapshotOrderScheduleCartStep,
} from "./steps/snapshot-order-schedule-cart"

// Schedules one of the buyer's open carts to be ordered later, once or on repeat. It keeps a copy of the cart, not
// the cart, so the buyer can go on using it; each run builds a new cart from the copy.
export const createOrderScheduleWorkflow = createWorkflow(
  "create-order-schedule",
  function (input: SnapshotOrderScheduleCartInput) {
    const snapshot = snapshotOrderScheduleCartStep(input)
    const schedule = createOrderScheduleStep(snapshot)
    emitEventStep({
      eventName: "order-schedule.created",
      data: transform({ schedule }, ({ schedule }) => ({ id: schedule.id })),
    })
    return new WorkflowResponse(schedule)
  }
)
