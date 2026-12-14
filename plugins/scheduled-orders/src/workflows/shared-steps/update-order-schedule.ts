import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import type { OrderScheduleFrequency, OrderScheduleStatus } from "../../modules/order-schedule/types"
import { orderScheduleNotFound, orderScheduleService, type OrderScheduleRow } from "../../order-schedules/access"

// Dates travel between steps as ISO strings: step data is serialized.
export type OrderScheduleUpdate = {
  id: string
  name?: string
  frequency?: OrderScheduleFrequency
  status?: OrderScheduleStatus
  starts_at?: string
  next_run_at?: string | null
  ends_at?: string | null
  last_run_at?: string | null
}

const toDate = (value: string | null) => (value === null ? null : new Date(value))
const toIso = (value: Date | string | null) => (value === null ? null : new Date(value).toISOString())

function toModel(update: OrderScheduleUpdate) {
  return {
    id: update.id,
    ...(update.name !== undefined ? { name: update.name } : {}),
    ...(update.frequency !== undefined ? { frequency: update.frequency } : {}),
    ...(update.status !== undefined ? { status: update.status } : {}),
    ...(update.starts_at !== undefined ? { starts_at: new Date(update.starts_at) } : {}),
    ...(update.next_run_at !== undefined ? { next_run_at: toDate(update.next_run_at) } : {}),
    ...(update.ends_at !== undefined ? { ends_at: toDate(update.ends_at) } : {}),
    ...(update.last_run_at !== undefined ? { last_run_at: toDate(update.last_run_at) } : {}),
  }
}

function previousOf(row: OrderScheduleRow): Required<OrderScheduleUpdate> {
  return {
    id: row.id,
    name: row.name,
    frequency: row.frequency,
    status: row.status,
    starts_at: new Date(row.starts_at).toISOString(),
    next_run_at: toIso(row.next_run_at),
    ends_at: toIso(row.ends_at),
    last_run_at: toIso(row.last_run_at),
  }
}

export const updateOrderScheduleStep = createStep(
  "update-order-schedule",
  async (input: OrderScheduleUpdate, { container }) => {
    const service = orderScheduleService(container)
    const [previous] = await service.listOrderSchedules({ id: input.id })
    if (!previous) {
      throw orderScheduleNotFound(input.id)
    }
    const updated = await service.updateOrderSchedules(toModel(input))
    return new StepResponse<OrderScheduleRow, OrderScheduleUpdate>(updated, previousOf(previous))
  },
  async (previous, { container }) => {
    if (previous) {
      await orderScheduleService(container).updateOrderSchedules(toModel(previous))
    }
  }
)
