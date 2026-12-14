import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { runDueOrderSchedules } from "../order-schedules/run-due-order-schedules"

// Places scheduled orders whose date has come. Turn off with ORDER_SCHEDULES_RUN=false.
export default async function runDueOrderSchedulesJob(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (process.env.ORDER_SCHEDULES_RUN === "false") {
    logger.info("[scheduled-orders:run-job] Skipped, turned off by env")
    return
  }
  const summary = await runDueOrderSchedules(container, new Date())
  if (summary.selected) {
    logger.info(
      `[scheduled-orders:run-job] Done selected=${summary.selected} placed=${summary.placed} needs_checkout=${summary.needs_checkout} failed=${summary.failed} skipped=${summary.skipped} errors=${summary.errors}`
    )
  }
}

export const config = {
  name: "run-due-order-schedules",
  schedule: "*/5 * * * *",
}
