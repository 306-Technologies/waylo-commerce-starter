import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { failStaleOrderScheduleRunsWorkflow } from "../workflows/fail-stale-order-schedule-runs"
import { runOrderScheduleWorkflow } from "../workflows/run-order-schedule"
import { orderScheduleService } from "./access"

export const DUE_BATCH_SIZE = 25

export type RunDueOrderSchedulesSummary = {
  selected: number
  placed: number
  needs_checkout: number
  failed: number
  skipped: number
  errors: number
}

const asError = (error: unknown) => (error instanceof Error ? error : new Error(String(error)))

// Runs the schedules whose date has come, oldest first, a bounded batch per call; the job calls it again. Each
// schedule runs under its own lock, and the run's unique (schedule, date) row stops a date from being placed twice
// even when two workers get past the lock.
export async function runDueOrderSchedules(container: MedusaContainer, now: Date): Promise<RunDueOrderSchedulesSummary> {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const locking = container.resolve(Modules.LOCKING)
  const summary: RunDueOrderSchedulesSummary = {
    selected: 0,
    placed: 0,
    needs_checkout: 0,
    failed: 0,
    skipped: 0,
    errors: 0,
  }

  try {
    await failStaleOrderScheduleRunsWorkflow(container).run({ input: { now: now.toISOString() } })
  } catch (error) {
    logger.error("[scheduled-orders:run] Couldn't close stale runs", asError(error))
  }

  const due = await orderScheduleService(container).listOrderSchedules(
    { status: "active", next_run_at: { $lte: now } },
    { select: ["id"], order: { next_run_at: "ASC" }, take: DUE_BATCH_SIZE }
  )
  summary.selected = due.length

  for (const { id } of due) {
    let ran = false
    try {
      await locking.execute(
        `order-schedule:${id}`,
        async () => {
          ran = true
          const { result } = await runOrderScheduleWorkflow(container).run({
            input: { id, now: now.toISOString() },
          })
          if (result.status) {
            summary[result.status] += 1
          } else {
            summary.skipped += 1
          }
        },
        { timeout: 1 }
      )
    } catch (error) {
      if (!ran) {
        // Another worker holds the schedule's lock.
        summary.skipped += 1
        continue
      }
      summary.errors += 1
      logger.error(`[scheduled-orders:run] Schedule ${id} failed to run`, asError(error))
    }
  }

  return summary
}
