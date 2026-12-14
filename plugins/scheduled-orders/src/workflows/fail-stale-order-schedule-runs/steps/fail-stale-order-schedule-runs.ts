import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { orderScheduleService } from "../../../order-schedules/access"

export const STALE_RUN_AFTER_MS = 30 * 60 * 1000
const BATCH = 100

// A run still processing after half an hour lost its worker. It is marked failed and never retried, since its order
// may have been placed; the merchant can check the customer's orders.
export const failStaleOrderScheduleRunsStep = createStep(
  "fail-stale-order-schedule-runs",
  async (input: { now: string }, { container }) => {
    const service = orderScheduleService(container)
    const before = new Date(new Date(input.now).getTime() - STALE_RUN_AFTER_MS)
    const stale = await service.listOrderScheduleRuns(
      { status: "processing", created_at: { $lt: before } },
      { select: ["id"], take: BATCH }
    )
    const ids = stale.map((run) => run.id)
    if (ids.length) {
      await service.updateOrderScheduleRuns(ids.map((id) => ({ id, status: "failed" as const, reason_code: "interrupted" })))
    }
    return new StepResponse(ids, ids)
  },
  async (ids, { container }) => {
    if (ids?.length) {
      await orderScheduleService(container).updateOrderScheduleRuns(
        ids.map((id) => ({ id, status: "processing" as const, reason_code: null }))
      )
    }
  }
)
