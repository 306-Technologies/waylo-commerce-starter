import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  type CheckoutNeededNotificationInput,
  sendCheckoutNeededNotificationStep,
} from "./steps/send-checkout-needed-notification"

// Tells the buyer a scheduled order is waiting for them to finish checkout.
export const notifyOrderScheduleCheckoutWorkflow = createWorkflow(
  "notify-order-schedule-checkout",
  function (input: CheckoutNeededNotificationInput) {
    return new WorkflowResponse(sendCheckoutNeededNotificationStep(input))
  }
)
