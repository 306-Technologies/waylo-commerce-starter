import type { ListOrderSchedulesQuery } from "./types"

export const orderScheduleKeys = {
  all: ["order-schedules"] as const,
  lists: () => [...orderScheduleKeys.all, "list"] as const,
  list: (query: ListOrderSchedulesQuery) => [...orderScheduleKeys.lists(), query] as const,
  detail: (id: string) => [...orderScheduleKeys.all, "detail", id] as const,
  runs: (id: string, offset: number) => [...orderScheduleKeys.all, "runs", id, offset] as const,
}
