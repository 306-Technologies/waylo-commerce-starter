import type { ListDocumentRegionsQuery } from "./types"

export const documentRegionKeys = {
  all: ["document-regions"] as const,
  lists: () => [...documentRegionKeys.all, "list"] as const,
  list: (query: ListDocumentRegionsQuery) => [...documentRegionKeys.lists(), query] as const,
  details: () => [...documentRegionKeys.all, "detail"] as const,
  detail: (id: string) => [...documentRegionKeys.details(), id] as const,
}
