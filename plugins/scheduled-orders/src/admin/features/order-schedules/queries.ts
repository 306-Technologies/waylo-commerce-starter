import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { orderSchedulesApi } from "./api"
import { orderScheduleKeys } from "./query-keys"
import type { ListOrderSchedulesQuery } from "./types"

export const RUNS_PAGE_SIZE = 10

export function useOrderSchedules(query: ListOrderSchedulesQuery) {
  return useQuery({
    queryKey: orderScheduleKeys.list(query),
    queryFn: () => orderSchedulesApi.list(query),
    placeholderData: keepPreviousData,
  })
}

export function useOrderSchedule(id: string) {
  return useQuery({
    queryKey: orderScheduleKeys.detail(id),
    queryFn: () => orderSchedulesApi.retrieve(id),
  })
}

export function useOrderScheduleRuns(id: string, offset: number) {
  return useQuery({
    queryKey: orderScheduleKeys.runs(id, offset),
    queryFn: () => orderSchedulesApi.runs(id, { limit: RUNS_PAGE_SIZE, offset }),
    placeholderData: keepPreviousData,
  })
}
