import type { StoreApiComponents } from "@waylo-commerce/types"

type Schemas = StoreApiComponents["schemas"]

export type OrderSchedule = Schemas["OrderSchedule"]
export type OrderScheduleDetail = Schemas["OrderScheduleDetail"]
export type OrderScheduleFrequency = Schemas["OrderScheduleFrequency"]
export type OrderScheduleStatus = Schemas["OrderScheduleStatus"]
export type OrderScheduleRun = Schemas["OrderScheduleRun"]
export type OrderScheduleAddress = Schemas["OrderScheduleAddress"]
export type CreateOrderSchedule = Omit<Schemas["CreateOrderSchedule"], "cart_id">
export type UpdateOrderSchedule = Schemas["UpdateOrderSchedule"]
