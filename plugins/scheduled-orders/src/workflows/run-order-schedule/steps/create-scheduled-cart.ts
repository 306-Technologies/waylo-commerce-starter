import type { CreateCartAddressDTO } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { createCartWorkflow } from "@medusajs/medusa/core-flows"
import type { OrderScheduleAddress } from "../../../modules/order-schedule/types"
import { reasonCode } from "../../../order-schedules/reason-code"
import type { CartOutcome } from "../../../order-schedules/run-outcome"
import type { ScheduledCart } from "./claim-order-schedule-run"

function toCartAddress(address: OrderScheduleAddress | null): CreateCartAddressDTO | undefined {
  if (!address) {
    return undefined
  }
  return {
    first_name: address.first_name ?? undefined,
    last_name: address.last_name ?? undefined,
    company: address.company ?? undefined,
    address_1: address.address_1,
    address_2: address.address_2 ?? undefined,
    city: address.city ?? undefined,
    province: address.province ?? undefined,
    postal_code: address.postal_code ?? undefined,
    country_code: address.country_code,
    phone: address.phone ?? undefined,
  }
}

// A new cart for the schedule's customer, through the native create cart: today's prices, stock, quantity rules and
// the company link apply as they do in the storefront. A refusal is the run's outcome, not an error.
export const createScheduledCartStep = createStep(
  "create-scheduled-cart",
  async (input: ScheduledCart, { container }) => {
    try {
      const { result } = await createCartWorkflow(container).run({
        input: {
          customer_id: input.customer_id,
          region_id: input.region_id,
          sales_channel_id: input.sales_channel_id,
          items: input.items,
          shipping_address: toCartAddress(input.shipping_address),
          billing_address: toCartAddress(input.billing_address ?? input.shipping_address),
        },
      })
      return new StepResponse<CartOutcome, string | null>({ cart_id: result.id, reason_code: null }, result.id)
    } catch (error) {
      const code = reasonCode(error, "cart_unavailable")
      container
        .resolve(ContainerRegistrationKeys.LOGGER)
        .warn(`[scheduled-orders:run] Couldn't build a cart for schedule ${input.schedule_id} (${code})`)
      return new StepResponse<CartOutcome, string | null>({ cart_id: null, reason_code: code }, null)
    }
  },
  // Only when the run itself fails: a cart that became an order stays.
  async (cartId, { container }) => {
    if (!cartId) {
      return
    }
    const carts = container.resolve(Modules.CART)
    const [cart] = await carts.listCarts({ id: cartId }, { select: ["id", "completed_at"] })
    if (cart && !cart.completed_at) {
      await carts.softDeleteCarts([cartId])
    }
  }
)
