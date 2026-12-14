import { mutate } from "@/lib/data/mutate"
import * as schedules from "@/lib/data/server/order-schedules"
import type { CreateOrderSchedule, UpdateOrderSchedule } from "@/types/order-schedule"
import { createServerFn } from "@tanstack/react-start"

const listOrderSchedulesFn = createServerFn({ method: "GET", strict: { output: false } }).handler(() =>
  schedules.listOrderSchedules()
)

const retrieveOrderScheduleFn = createServerFn({ method: "GET", strict: { output: false } })
  .validator((id: string) => id)
  .handler(({ data }) => schedules.retrieveOrderSchedule(data))

const listOrderScheduleRunsFn = createServerFn({ method: "GET", strict: { output: false } })
  .validator((id: string) => id)
  .handler(({ data }) => schedules.listOrderScheduleRuns(data))

const scheduleCurrentCartFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator((data: CreateOrderSchedule) => data)
  .handler(({ data }) => schedules.scheduleCurrentCart(data))

const updateOrderScheduleFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator((data: UpdateOrderSchedule & { id: string }) => data)
  .handler(({ data }) => schedules.updateOrderSchedule(data))

const changeOrderScheduleFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator((data: { id: string; action: schedules.ScheduleAction }) => data)
  .handler(({ data }) => schedules.changeOrderSchedule(data))

const openScheduleRunCartFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator((data: { id: string; runId: string }) => data)
  .handler(({ data }) => schedules.openScheduleRunCart(data))

export type { ScheduleAction } from "@/lib/data/server/order-schedules"
export const listOrderSchedules = () => listOrderSchedulesFn()
export const retrieveOrderSchedule = (id: string) => retrieveOrderScheduleFn({ data: id })
export const listOrderScheduleRuns = (id: string) => listOrderScheduleRunsFn({ data: id })
export const scheduleCurrentCart = (data: CreateOrderSchedule) => mutate(() => scheduleCurrentCartFn({ data }))
export const updateOrderSchedule = (data: UpdateOrderSchedule & { id: string }) =>
  mutate(() => updateOrderScheduleFn({ data }))
export const changeOrderSchedule = (data: { id: string; action: schedules.ScheduleAction }) =>
  mutate(() => changeOrderScheduleFn({ data }))
export const openScheduleRunCart = (data: { id: string; runId: string }) =>
  mutate(() => openScheduleRunCartFn({ data }))
