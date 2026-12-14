import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { documentRequirementsApi } from "./api"
import { documentRegionKeys } from "./query-keys"
import type { ListDocumentRegionsQuery } from "./types"

// A country has at most a few dozen states or provinces.
export const ALL_PROVINCES_LIMIT = 200

export function useDocumentRegions(query: ListDocumentRegionsQuery) {
  return useQuery({
    queryKey: documentRegionKeys.list(query),
    queryFn: () => documentRequirementsApi.listRegions(query),
    placeholderData: keepPreviousData,
  })
}

export function useDocumentRegion(id: string) {
  return useQuery({
    queryKey: documentRegionKeys.detail(id),
    queryFn: () => documentRequirementsApi.retrieveRegion(id),
    enabled: Boolean(id),
  })
}
