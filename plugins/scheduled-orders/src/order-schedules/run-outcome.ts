import type { OrderScheduleRunStatus } from "../modules/order-schedule/types"
import { nextRunAt, type ScheduleDates } from "./next-run"

export type CartOutcome = { cart_id: string | null; reason_code: string | null }

export type CheckoutOutcome =
  | { status: "placed"; order_id: string; reason_code: null }
  | { status: "needs_checkout"; order_id: null; reason_code: string }

export type RunOutcome = {
  status: Exclude<OrderScheduleRunStatus, "processing">
  cart_id: string | null
  order_id: string | null
  reason_code: string | null
}

// No cart means the run failed; a cart that wasn't checked out waits for the buyer.
export function runOutcome(cart: CartOutcome | undefined, checkout: CheckoutOutcome | undefined): RunOutcome {
  if (!cart?.cart_id) {
    return { status: "failed", cart_id: null, order_id: null, reason_code: cart?.reason_code ?? "cart_unavailable" }
  }
  if (!checkout) {
    return { status: "needs_checkout", cart_id: cart.cart_id, order_id: null, reason_code: "checkout_refused" }
  }
  return { status: checkout.status, cart_id: cart.cart_id, order_id: checkout.order_id, reason_code: checkout.reason_code }
}

// After a run the schedule moves to its first date after both the run's date and now, so dates missed while nothing
// ran are skipped, never placed late in a burst. With none left it completes.
export function advanceSchedule(
  schedule: ScheduleDates,
  scheduledFor: string,
  now: string
): { status: "active" | "completed"; next_run_at: string | null; last_run_at: string } {
  const after = new Date(Math.max(new Date(scheduledFor).getTime(), new Date(now).getTime()))
  const next = nextRunAt(schedule, after)
  return next
    ? { status: "active", next_run_at: next.toISOString(), last_run_at: now }
    : { status: "completed", next_run_at: null, last_run_at: now }
}
