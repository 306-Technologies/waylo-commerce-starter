import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import type { Logger } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { notifyOrderScheduleCheckoutWorkflow } from "../workflows/notify-order-schedule-checkout"

type CheckoutNeededPayload = { id: string; run_id: string; cart_id: string }

export default async function notifyOrderScheduleCheckout({ event, container }: SubscriberArgs<CheckoutNeededPayload>) {
  try {
    await notifyOrderScheduleCheckoutWorkflow(container).run({ input: event.data })
  } catch (error) {
    container
      .resolve<Logger>(ContainerRegistrationKeys.LOGGER)
      .error(
        `[scheduled-orders:notify] Couldn't notify the buyer about run ${event.data.run_id}`,
        error instanceof Error ? error : undefined
      )
  }
}

export const config: SubscriberConfig = {
  event: "order-schedule.checkout-needed",
}
