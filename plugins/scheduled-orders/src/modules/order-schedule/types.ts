import type { StoreApiComponents } from "@waylo-commerce/types"

type Schemas = StoreApiComponents["schemas"]

export type OrderScheduleFrequency = Schemas["OrderScheduleFrequency"]
export type OrderScheduleStatus = Schemas["OrderScheduleStatus"]
export type OrderScheduleRunStatus = Schemas["OrderScheduleRunStatus"]
export type OrderScheduleAddress = Schemas["OrderScheduleAddress"]

export type OrderScheduleItem = { variant_id: string; quantity: number }

export const ORDER_SCHEDULE_FREQUENCIES = [
  "once",
  "weekly",
  "every_2_weeks",
  "monthly",
  "quarterly",
] as const satisfies readonly OrderScheduleFrequency[]

export const ORDER_SCHEDULE_STATUSES = [
  "active",
  "paused",
  "canceled",
  "completed",
] as const satisfies readonly OrderScheduleStatus[]

export const ORDER_SCHEDULE_RUN_STATUSES = [
  "processing",
  "placed",
  "needs_checkout",
  "failed",
] as const satisfies readonly OrderScheduleRunStatus[]
