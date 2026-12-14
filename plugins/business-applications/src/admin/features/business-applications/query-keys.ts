import type { ListBusinessApplicationsQuery } from "./types"

export const businessApplicationKeys = {
  all: ["business-applications"] as const,
  lists: () => [...businessApplicationKeys.all, "list"] as const,
  list: (query: ListBusinessApplicationsQuery) => [...businessApplicationKeys.lists(), query] as const,
  detail: (id: string) => [...businessApplicationKeys.all, "detail", id] as const,
}
