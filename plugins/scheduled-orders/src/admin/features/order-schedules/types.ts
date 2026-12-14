import type { AdminApiComponents, AdminApiOperations } from "@waylo-commerce/types"

type Schemas = AdminApiComponents["schemas"]

export type OrderSchedule = Schemas["AdminOrderSchedule"]
export type OrderScheduleDetail = Schemas["AdminOrderScheduleDetail"]
export type OrderScheduleStatus = Schemas["OrderScheduleStatus"]
export type OrderScheduleFrequency = Schemas["OrderScheduleFrequency"]
export type OrderScheduleRun = Schemas["OrderScheduleRun"]
export type OrderScheduleRunStatus = Schemas["OrderScheduleRunStatus"]
export type OrderScheduleAddress = Schemas["OrderScheduleAddress"]
export type ListOrderSchedulesResponse =
  AdminApiOperations["adminListOrderSchedules"]["responses"]["200"]["content"]["application/json"]
export type ListOrderScheduleRunsResponse =
  AdminApiOperations["adminListOrderScheduleRuns"]["responses"]["200"]["content"]["application/json"]
export type OrderScheduleResponse = { order_schedule: OrderScheduleDetail }
export type ListOrderSchedulesQuery = {
  limit: number
  offset: number
  order?: string
  status?: OrderScheduleStatus[]
}
