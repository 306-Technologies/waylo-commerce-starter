import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { orderScheduleService } from "../../../order-schedules/access"
import { hasNotificationChannel } from "../../../order-schedules/notification-channel"

export type CheckoutNeededNotificationInput = { id: string; run_id: string; cart_id: string }

export const CHECKOUT_NEEDED_TEMPLATE = "order-schedule-checkout-needed"

type CustomerRow = { id: string; email: string | null }

// Emails the buyer once per run, when an email provider is set up. Fail-soft: a missing provider or a send error is
// logged and the run stays as it is. Nothing to compensate: a sent email can't be unsent.
export const sendCheckoutNeededNotificationStep = createStep(
  "send-checkout-needed-notification",
  async (input: CheckoutNeededNotificationInput, { container }) => {
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
    const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
    if (!hasNotificationChannel(config.modules, "email")) {
      logger.debug(`[scheduled-orders:notify] No email provider, run ${input.run_id} not emailed`)
      return new StepResponse({ sent: false })
    }
    try {
      const service = orderScheduleService(container)
      const [[schedule], [run]] = await Promise.all([
        service.listOrderSchedules({ id: input.id }, { select: ["id", "name", "customer_id"] }),
        service.listOrderScheduleRuns({ id: input.run_id }, { select: ["id", "scheduled_for", "reason_code"] }),
      ])
      if (!schedule || !run) {
        return new StepResponse({ sent: false })
      }
      const query = container.resolve(ContainerRegistrationKeys.QUERY)
      const { data } = await query.graph({
        entity: "customer",
        fields: ["id", "email"],
        filters: { id: schedule.customer_id },
      })
      const [customer]: CustomerRow[] = data
      if (!customer?.email) {
        logger.info(`[scheduled-orders:notify] Customer ${schedule.customer_id} has no email, run ${run.id} not emailed`)
        return new StepResponse({ sent: false })
      }
      await container.resolve(Modules.NOTIFICATION).createNotifications({
        to: customer.email,
        channel: "email",
        template: CHECKOUT_NEEDED_TEMPLATE,
        trigger_type: "order-schedule.checkout-needed",
        resource_id: schedule.id,
        resource_type: "order_schedule",
        receiver_id: customer.id,
        // Stable per run: Medusa skips a key it already sent.
        idempotency_key: `${CHECKOUT_NEEDED_TEMPLATE}:${run.id}`,
        data: {
          order_schedule_id: schedule.id,
          name: schedule.name,
          run_id: run.id,
          cart_id: input.cart_id,
          scheduled_for: new Date(run.scheduled_for).toISOString(),
          reason_code: run.reason_code,
        },
      })
      return new StepResponse({ sent: true })
    } catch (error) {
      logger.warn(
        `[scheduled-orders:notify] Couldn't email the buyer about run ${input.run_id}: ${
          error instanceof Error ? error.message : String(error)
        }`
      )
      return new StepResponse({ sent: false })
    }
  }
)
