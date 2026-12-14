import "@tanstack/react-start/server-only"

import { sdk } from "@/lib/config"
import { getAuthHeaders, getCartId, getPreviousCartId, setCartId, setPreviousCartId } from "@/lib/data/server/cookies"
import medusaError from "@/lib/util/medusa-error"
import type {
  CreateOrderSchedule,
  OrderSchedule,
  OrderScheduleDetail,
  OrderScheduleRun,
  UpdateOrderSchedule,
} from "@/types/order-schedule"

const path = (id: string) => `/store/order-schedules/${encodeURIComponent(id)}`

export type ScheduleAction = "pause" | "resume" | "cancel"

export async function listOrderSchedules(): Promise<OrderSchedule[]> {
  const { order_schedules } = await sdk.client.fetch<{ order_schedules: OrderSchedule[] }>("/store/order-schedules", {
    method: "GET",
    headers: await getAuthHeaders(),
  })
  return order_schedules
}

export async function retrieveOrderSchedule(id: string): Promise<OrderScheduleDetail | null> {
  return sdk.client
    .fetch<{ order_schedule: OrderScheduleDetail }>(path(id), { method: "GET", headers: await getAuthHeaders() })
    .then(({ order_schedule }) => order_schedule)
    .catch(() => null)
}

export async function listOrderScheduleRuns(id: string): Promise<OrderScheduleRun[]> {
  const { runs } = await sdk.client.fetch<{ runs: OrderScheduleRun[] }>(`${path(id)}/runs`, {
    method: "GET",
    headers: await getAuthHeaders(),
    query: { limit: 50 },
  })
  return runs
}

// Scheduling copies the cart; the buyer keeps it.
export async function scheduleCurrentCart(input: CreateOrderSchedule): Promise<OrderSchedule> {
  const cartId = await getCartId()
  if (!cartId) {
    throw new Error("There is no cart to schedule")
  }
  const { order_schedule } = await sdk.client
    .fetch<{ order_schedule: OrderSchedule }>("/store/order-schedules", {
      method: "POST",
      headers: await getAuthHeaders(),
      body: { ...input, cart_id: cartId },
    })
    .catch(medusaError)
  return order_schedule
}

export async function updateOrderSchedule({ id, ...body }: UpdateOrderSchedule & { id: string }): Promise<void> {
  await sdk.client.fetch(path(id), { method: "POST", headers: await getAuthHeaders(), body }).catch(medusaError)
}

export async function changeOrderSchedule({ id, action }: { id: string; action: ScheduleAction }): Promise<void> {
  const headers = await getAuthHeaders()
  await (action === "cancel"
    ? sdk.client.fetch(path(id), { method: "DELETE", headers })
    : sdk.client.fetch(`${path(id)}/${action}`, { method: "POST", headers })
  ).catch(medusaError)
}

// A run checkout refused leaves its cart for the owner to finish. It becomes the current cart; the cart the buyer
// had is set aside and comes back once the order is placed.
export async function openScheduleRunCart({ id, runId }: { id: string; runId: string }): Promise<void> {
  const runs = await listOrderScheduleRuns(id)
  const run = runs.find((candidate) => candidate.id === runId)
  if (!run?.cart_id || run.status !== "needs_checkout") {
    throw new Error("This run has no cart to check out")
  }
  const [current, previous] = await Promise.all([getCartId(), getPreviousCartId()])
  if (current && current !== run.cart_id && !previous) {
    await setPreviousCartId(current)
  }
  await setCartId(run.cart_id)
}
