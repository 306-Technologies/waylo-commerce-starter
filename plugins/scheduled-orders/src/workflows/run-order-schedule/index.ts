import { emitEventStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { advanceSchedule, runOutcome } from "../../order-schedules/run-outcome"
import { updateOrderScheduleStep } from "../shared-steps/update-order-schedule"
import { checkoutScheduledCartStep } from "./steps/checkout-scheduled-cart"
import { type ClaimOrderScheduleRunInput, claimOrderScheduleRunStep } from "./steps/claim-order-schedule-run"
import { createScheduledCartStep } from "./steps/create-scheduled-cart"
import { finishOrderScheduleRunStep } from "./steps/finish-order-schedule-run"

// Places one due date of a schedule: claims the date, moves the schedule on, builds a new cart and checks it out by
// invoice. When checkout is refused the cart is kept and the buyer is told to finish checkout; nothing ever bypasses
// the company's net terms, spending limits or approvals.
export const runOrderScheduleWorkflow = createWorkflow(
  "run-order-schedule",
  function (input: ClaimOrderScheduleRunInput) {
    const claim = claimOrderScheduleRunStep(input)

    when("order-schedule-date-due", { claim }, ({ claim }) => claim.due).then(() => {
      updateOrderScheduleStep(
        transform({ claim, input }, ({ claim, input }) => ({
          id: input.id,
          ...advanceSchedule(claim.dates, claim.scheduled_for, input.now),
        }))
      )
    })

    const cartInput = transform({ claim, input }, ({ claim, input }) => ({
      schedule_id: input.id,
      customer_id: claim.cart?.customer_id ?? "",
      region_id: claim.cart?.region_id ?? "",
      sales_channel_id: claim.cart?.sales_channel_id ?? "",
      items: claim.cart?.items ?? [],
      shipping_address: claim.cart?.shipping_address ?? null,
      billing_address: claim.cart?.billing_address ?? null,
      shipping_option_id: claim.cart?.shipping_option_id ?? null,
    }))

    const cart = when("order-schedule-run-claimed", { claim }, ({ claim }) => claim.claimed).then(() =>
      createScheduledCartStep(cartInput)
    )

    const checkout = when("order-schedule-cart-built", { cart }, ({ cart }) => !!cart?.cart_id).then(() =>
      checkoutScheduledCartStep(
        transform({ cart, cartInput }, ({ cart, cartInput }) => ({
          schedule_id: cartInput.schedule_id,
          cart_id: cart?.cart_id ?? "",
          customer_id: cartInput.customer_id,
          shipping_option_id: cartInput.shipping_option_id,
        }))
      )
    )

    const finished = when("order-schedule-run-to-finish", { claim }, ({ claim }) => claim.claimed).then(() =>
      finishOrderScheduleRunStep(
        transform({ claim, cart, checkout }, ({ claim, cart, checkout }) => ({
          run_id: claim.run_id ?? "",
          ...runOutcome(cart, checkout),
        }))
      )
    )

    when("order-schedule-order-placed", { finished }, ({ finished }) => finished?.status === "placed").then(() => {
      emitEventStep({
        eventName: "order-schedule.order-placed",
        data: transform({ input, finished }, ({ input, finished }) => ({
          id: input.id,
          run_id: finished?.run_id,
          order_id: finished?.order_id,
        })),
      }).config({ name: "emit-order-schedule-order-placed" })
    })

    when("order-schedule-checkout-needed", { finished }, ({ finished }) => finished?.status === "needs_checkout").then(
      () => {
        emitEventStep({
          eventName: "order-schedule.checkout-needed",
          data: transform({ input, finished }, ({ input, finished }) => ({
            id: input.id,
            run_id: finished?.run_id,
            cart_id: finished?.cart_id,
          })),
        }).config({ name: "emit-order-schedule-checkout-needed" })
      }
    )

    return new WorkflowResponse(
      transform({ claim, finished }, ({ claim, finished }) => ({
        run_id: claim.run_id,
        status: finished?.status ?? null,
      }))
    )
  }
)
