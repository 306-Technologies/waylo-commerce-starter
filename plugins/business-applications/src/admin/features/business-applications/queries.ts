import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { businessApplicationsApi } from "./api"
import { businessApplicationKeys } from "./query-keys"
import type { ListBusinessApplicationsQuery } from "./types"

export function useBusinessApplications(query: ListBusinessApplicationsQuery) {
  return useQuery({
    queryKey: businessApplicationKeys.list(query),
    queryFn: () => businessApplicationsApi.list(query),
    placeholderData: keepPreviousData,
  })
}

export function useBusinessApplication(id: string) {
  return useQuery({
    queryKey: businessApplicationKeys.detail(id),
    queryFn: () => businessApplicationsApi.retrieve(id),
  })
}
