import { sdk } from "../../lib/sdk"
import type {
  ListOrderScheduleRunsResponse,
  ListOrderSchedulesQuery,
  ListOrderSchedulesResponse,
  OrderScheduleResponse,
} from "./types"

const path = (id: string) => `/admin/order-schedules/${encodeURIComponent(id)}`

export const orderSchedulesApi = {
  list: (query: ListOrderSchedulesQuery) =>
    sdk.client.fetch<ListOrderSchedulesResponse>("/admin/order-schedules", { query }),
  retrieve: (id: string) => sdk.client.fetch<OrderScheduleResponse>(path(id)),
  runs: (id: string, query: { limit: number; offset: number }) =>
    sdk.client.fetch<ListOrderScheduleRunsResponse>(`${path(id)}/runs`, { query }),
  pause: (id: string) => sdk.client.fetch(`${path(id)}/pause`, { method: "POST" }),
  resume: (id: string) => sdk.client.fetch(`${path(id)}/resume`, { method: "POST" }),
  cancel: (id: string) => sdk.client.fetch(`${path(id)}/cancel`, { method: "POST" }),
}
