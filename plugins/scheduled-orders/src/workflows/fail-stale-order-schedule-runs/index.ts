import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { failStaleOrderScheduleRunsStep } from "./steps/fail-stale-order-schedule-runs"

// Closes runs whose worker stopped mid-run, so they don't show as processing forever.
export const failStaleOrderScheduleRunsWorkflow = createWorkflow(
  "fail-stale-order-schedule-runs",
  function (input: { now: string }) {
    return new WorkflowResponse(failStaleOrderScheduleRunsStep(input))
  }
)
