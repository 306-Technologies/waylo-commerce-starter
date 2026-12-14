import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { orderScheduleService } from "../../../order-schedules/access"
import type { RunOutcome } from "../../../order-schedules/run-outcome"

export type FinishOrderScheduleRunInput = RunOutcome & { run_id: string }

export const finishOrderScheduleRunStep = createStep(
  "finish-order-schedule-run",
  async (input: FinishOrderScheduleRunInput, { container }) => {
    await orderScheduleService(container).updateOrderScheduleRuns({
      id: input.run_id,
      status: input.status,
      cart_id: input.cart_id,
      order_id: input.order_id,
      reason_code: input.reason_code,
    })
    return new StepResponse(input, input.run_id)
  },
  // Back to processing, so the claim's compensation marks it failed.
  async (runId, { container }) => {
    if (runId) {
      await orderScheduleService(container).updateOrderScheduleRuns({ id: runId, status: "processing" })
    }
  }
)
