import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import {
  addShippingMethodToCartWorkflow,
  completeCartWorkflow,
  createPaymentCollectionForCartWorkflow,
  createPaymentSessionsWorkflow,
} from "@medusajs/medusa/core-flows"
import { reasonCode } from "../../../order-schedules/reason-code"
import type { CheckoutOutcome } from "../../../order-schedules/run-outcome"

// The waylo-pay invoice provider as the preset registers it.
const PAY_BY_INVOICE_PROVIDER_ID = "pp_invoice_waylo-pay"

export type CheckoutScheduledCartInput = {
  schedule_id: string
  cart_id: string
  customer_id: string
  shipping_option_id: string | null
}

const needsCheckout = (reason_code: string): CheckoutOutcome => ({
  status: "needs_checkout",
  order_id: null,
  reason_code,
})

// Pays by invoice and completes the cart through the native checkout, so the company plugin's checks decide: active
// net terms, no overdue invoice, the credit and spending limits, approvals. Any refusal leaves the cart for the buyer
// to check out. Nothing to compensate: a placed order is the run's result and can't be unplaced.
export const checkoutScheduledCartStep = createStep(
  "checkout-scheduled-cart",
  async (input: CheckoutScheduledCartInput, { container }) => {
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
    const refused = (error: unknown, fallback: string) => {
      const code = reasonCode(error, fallback)
      logger.info(`[scheduled-orders:run] Schedule ${input.schedule_id} needs checkout of cart ${input.cart_id} (${code})`)
      return needsCheckout(code)
    }

    if (input.shipping_option_id) {
      try {
        await addShippingMethodToCartWorkflow(container).run({
          input: { cart_id: input.cart_id, options: [{ id: input.shipping_option_id }] },
        })
      } catch (error) {
        return new StepResponse<CheckoutOutcome>(refused(error, "shipping_unavailable"))
      }
    }

    try {
      const { result: collection } = await createPaymentCollectionForCartWorkflow(container).run({
        input: { cart_id: input.cart_id },
      })
      await createPaymentSessionsWorkflow(container).run({
        input: {
          payment_collection_id: collection.id,
          provider_id: PAY_BY_INVOICE_PROVIDER_ID,
          customer_id: input.customer_id,
        },
      })
    } catch (error) {
      return new StepResponse<CheckoutOutcome>(refused(error, "payment_unavailable"))
    }

    try {
      const { result } = await completeCartWorkflow(container).run({ input: { id: input.cart_id } })
      return new StepResponse<CheckoutOutcome>({ status: "placed", order_id: result.id, reason_code: null })
    } catch (error) {
      return new StepResponse<CheckoutOutcome>(refused(error, "checkout_refused"))
    }
  }
)
