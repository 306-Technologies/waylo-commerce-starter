const runWorkflow = jest.fn()
const failStaleWorkflow = jest.fn()

jest.mock("../../workflows/run-order-schedule", () => ({
  runOrderScheduleWorkflow: () => ({ run: runWorkflow }),
}))
jest.mock("../../workflows/fail-stale-order-schedule-runs", () => ({
  failStaleOrderScheduleRunsWorkflow: () => ({ run: failStaleWorkflow }),
}))

import type { MedusaContainer } from "@medusajs/framework/types"
import { DUE_BATCH_SIZE, runDueOrderSchedules } from "../run-due-order-schedules"

const now = new Date("2027-03-10T12:00:00.000Z")

type Execute = (key: string, job: () => Promise<void>, options: { timeout: number }) => Promise<void>

const setup = (ids: string[], execute?: Execute) => {
  const listOrderSchedules = jest.fn().mockResolvedValue(ids.map((id) => ({ id })))
  const logger = { error: jest.fn(), info: jest.fn(), warn: jest.fn() }
  const locking = { execute: jest.fn<Promise<void>, Parameters<Execute>>(execute ?? ((_key, job) => job())) }
  const services: Record<string, unknown> = { scheduledOrder: { listOrderSchedules }, logger, locking }
  const container = { resolve: (key: string) => services[key] } as unknown as MedusaContainer
  return { container, listOrderSchedules, logger, locking }
}

describe("runDueOrderSchedules", () => {
  beforeEach(() => {
    runWorkflow.mockReset()
    failStaleWorkflow.mockReset().mockResolvedValue({ result: [] })
  })

  it("selects a bounded batch of active schedules that are due, oldest first", async () => {
    const { container, listOrderSchedules } = setup([])
    await runDueOrderSchedules(container, now)
    expect(listOrderSchedules).toHaveBeenCalledWith(
      { status: "active", next_run_at: { $lte: now } },
      { select: ["id"], order: { next_run_at: "ASC" }, take: DUE_BATCH_SIZE }
    )
    expect(failStaleWorkflow).toHaveBeenCalledWith({ input: { now: now.toISOString() } })
  })

  it("runs each schedule under its own lock and counts the outcomes", async () => {
    runWorkflow
      .mockResolvedValueOnce({ result: { run_id: "r1", status: "placed" } })
      .mockResolvedValueOnce({ result: { run_id: "r2", status: "needs_checkout" } })
      .mockResolvedValueOnce({ result: { run_id: null, status: null } })
    const { container, locking } = setup(["osch_1", "osch_2", "osch_3"])

    const summary = await runDueOrderSchedules(container, now)

    expect(locking.execute.mock.calls.map(([key]) => key)).toEqual([
      "order-schedule:osch_1",
      "order-schedule:osch_2",
      "order-schedule:osch_3",
    ])
    expect(runWorkflow).toHaveBeenCalledWith({ input: { id: "osch_1", now: now.toISOString() } })
    expect(summary).toEqual({ selected: 3, placed: 1, needs_checkout: 1, failed: 0, skipped: 1, errors: 0 })
  })

  it("skips a schedule another worker holds, without running it", async () => {
    const { container } = setup(["osch_1"], () => Promise.reject(new Error("Timed-out acquiring lock.")))
    const summary = await runDueOrderSchedules(container, now)
    expect(runWorkflow).not.toHaveBeenCalled()
    expect(summary).toMatchObject({ selected: 1, skipped: 1, errors: 0 })
  })

  it("logs a schedule that fails and goes on with the next", async () => {
    runWorkflow
      .mockRejectedValueOnce(new Error("database down"))
      .mockResolvedValueOnce({ result: { run_id: "r2", status: "failed" } })
    const { container, logger } = setup(["osch_1", "osch_2"])

    const summary = await runDueOrderSchedules(container, now)

    expect(summary).toMatchObject({ errors: 1, failed: 1 })
    expect(logger.error).toHaveBeenCalledWith("[scheduled-orders:run] Schedule osch_1 failed to run", expect.any(Error))
  })
})
